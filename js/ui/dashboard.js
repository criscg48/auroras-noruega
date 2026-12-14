import { ARCTIC_SPOTS, DARK_SKY_SPOTS, CACHE_TTL, DARK_SPOT_THRESHOLDS } from '../config.js';
import * as BorealWeatherCore from '../engine/weather-core.js';
import { createForecastChartRenderer } from './forecast-chart.js';
import { createAuroraForecastMap } from './forecast-map.js';
import { createApiCache } from '../services/api-cache.js';
import { fetchNoaaSpaceWeather as loadNoaa } from '../services/noaa-service.js';
import { fetchMetNorwaySeries, fetchOpenMeteoSeries } from '../services/weather-service.js';
import { fetchVegvesenAdvisories } from '../services/vegvesen-service.js';
import { fetchDarkSkyRouteTable } from '../services/route-service.js';
import * as BorealRoadEngine from '../engine/road-engine.js';
import { createNowcast } from './nowcast.js';
import { searchNorwegianPlaces } from '../services/place-search-service.js';

// ==========================================
// 1. CONFIGURATION & ARCTIC DESTINATIONS
// ==========================================


// Curated Safe Dark-Sky Viewing Spots & Microclimate Escape Zones (Tromsø & Lofoten)


const state = {
    selectedSpotId: 'svolvaer',
    customSpot: null,
    userGps: null, // { lat, lon, label }
    showAllDarkSpots: false,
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
    weatherData: {},
    dataRevision: 0,
    sourceStatus: { noaa: 'No disponible', met: 'Pendiente', ecmwf: 'Pendiente', vegvesen: 'Pendiente' }
};
let nowcastController = null;
let placeSearchController = null;
let placeSearchTimer = null;
let placeSearchResults = [];
let selectedPlace = null;

// Icons are decorative; the dashboard must still start if the CDN is blocked.
function refreshIcons(root = document) {
    const iconLibrary = globalThis.lucide;
    if (iconLibrary && typeof iconLibrary.createIcons === 'function') {
        iconLibrary.createIcons({ root });
    }
}

/** Single commit point for asynchronous data updates; control interactions stay explicit in their actions. */
function commitState(patch) {
    Object.assign(state, patch);
    return state;
}

const renderForecastSvgChart = createForecastChartRenderer({ state, getActiveSpot, formatHour, formatDayShort, calculateAuroraViewingScore });
const renderAuroraForecastMap = createAuroraForecastMap({ state, formatDayShort, formatHour, calculateAuroraViewingScore, getKpAtTime });


// ==========================================
// 2. INITIALIZATION, CLOCK & GPS
// ==========================================
export function startDashboard() {
    refreshIcons();
    renderLocationTabs();
    setupNorwegianPlaceSearch();
    nowcastController = createNowcast({ getLocation: () => state.userGps || getActiveSpot() });
    updateOsloClock();
    setInterval(updateOsloClock, 15000);
    // Paint the selected location with local fallback immediately; network refresh runs in parallel.
    try {
        renderDashboard();
    } catch (error) {
        console.error('No se pudo dibujar el panel inicial; se mantienen las pestañas y se reintenta al recibir datos:', error);
    }
    void refreshAllData();
}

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
            commitState({ userGps: { lat, lon, label: 'Tu GPS' } });
            label.textContent = 'GPS Activo';
            document.getElementById('gpsLocateBtn').classList.add('bg-emerald-500/20', 'text-emerald-300', 'border-emerald-500/40');
            renderDashboard();
            nowcastController?.refresh();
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

const { fetchJson: fetchJsonWithCache } = createApiCache();
const osrmRoutesByOrigin = new Map();
const osrmRequestsInFlight = new Set();

function makeRouteOriginKey(origin) {
    return `${Number(origin.lat).toFixed(2)},${Number(origin.lon).toFixed(2)}`;
}

function requestDarkSkyRoutes(origin) {
    const originKey = makeRouteOriginKey(origin);
    const cached = osrmRoutesByOrigin.get(originKey);
    if (cached && Date.now() - cached.savedAt < CACHE_TTL.osrm) return cached;
    if (!osrmRequestsInFlight.has(originKey)) {
        osrmRequestsInFlight.add(originKey);
        fetchDarkSkyRouteTable(origin, DARK_SKY_SPOTS, fetchJsonWithCache)
            .then(result => {
                osrmRoutesByOrigin.set(originKey, { ...result, savedAt: Date.now() });
                const activeOrigin = state.userGps || (() => {
                    const spot = getActiveSpot();
                    return { lat: spot.lat, lon: spot.lon };
                })();
                if (makeRouteOriginKey(activeOrigin) === originKey) renderSmartSpotRecommender(getActiveSpot());
            })
            .catch(error => console.warn('OSRM no disponible; se mantienen tiempos estimados de invierno:', error))
            .finally(() => osrmRequestsInFlight.delete(originKey));
    }
    return null;
}

function refreshOverallSourceStatus() {
    const labels = [['NOAA', 'noaa'], ['MET', 'met'], ['ECMWF', 'ecmwf'], ['Vegvesen', 'vegvesen']]
        .filter(([, key]) => state.sourceStatus[key] && state.sourceStatus[key] !== 'Pendiente')
        .map(([name, key]) => `${name} ${state.sourceStatus[key]}`);
    const anyUsable = Object.values(state.sourceStatus).some(value => ['En vivo', 'En vivo parcial', 'Parcial', 'Caché', 'Caché desfasada', 'Respaldo'].includes(value));
    commitState({ isLive: Object.values(state.sourceStatus).some(value => value.startsWith('En vivo')) });
    updateConnectionStatus(anyUsable ? (state.isLive ? 'live' : 'fallback') : 'offline', labels.join(' · ') || 'Fuentes no disponibles');
    const badge = document.getElementById('dataSourceBadge');
    if (badge) badge.title = labels.join(' · ');
}

async function refreshAllData() {
    const refreshIcon = document.getElementById('refreshIcon');
    if (refreshIcon) refreshIcon.classList.add('animate-spin');
    updateConnectionStatus('connecting', 'Actualizando fuentes meteorológicas...');
    try {
        const results = await Promise.allSettled([
            fetchNoaaSpaceWeather(), fetchAllSpotsWeather(), fetchVegvesenRoadAdvisories()
        ]);
        results.forEach((result, index) => {
            if (result.status === 'rejected') console.warn(`Error parcial de fuente ${index}:`, result.reason);
        });
        ensureFallbackWeatherData();
    } finally {
        commitState({ forecastUpdatedAt: new Date() });
        refreshOverallSourceStatus();
        renderDashboard();
        refreshIcons();
        if (refreshIcon) setTimeout(() => refreshIcon.classList.remove('animate-spin'), 450);
    }
}

async function fetchNoaaSpaceWeather() {
    try {
        const result = await loadNoaa(fetchJsonWithCache);
        commitState({
            spaceWeather: { ...state.spaceWeather, ...result.patch },
            sourceStatus: { ...state.sourceStatus, noaa: result.source },
            dataRevision: state.dataRevision + 1
        });
    } catch (error) {
        commitState({ sourceStatus: { ...state.sourceStatus, noaa: 'No disponible' } });
        console.warn('NOAA SWPC:', error);
    }
}

function normalizeNoaaRows(data, legacyHeaders = []) {
    return BorealWeatherCore.normalizeNoaaRows(data, legacyHeaders);
}

function parseNoaaTimestamp(value) {
    return BorealWeatherCore.parseTimestamp(value);
}

function isNoaaActiveRow(row) {
    return BorealWeatherCore.activeRow(row);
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

function updateWeatherSpot(spotId, weatherPatch, sourcePatch) {
    const previous = state.weatherData[spotId] || { met: [], ecmwf: [], source: {} };
    const weather = { ...previous, ...weatherPatch, source: { ...previous.source, ...sourcePatch } };
    commitState({ weatherData: { ...state.weatherData, [spotId]: weather }, dataRevision: state.dataRevision + 1 });
    const entries = Object.values(state.weatherData);
    for (const key of ['met', 'ecmwf']) {
        const statuses = entries.map(item => item.source?.[key]).filter(Boolean);
        const status = statuses.length && statuses.every(value => value === 'En vivo') ? 'En vivo'
            : statuses.some(value => value === 'En vivo') ? 'En vivo parcial'
                : statuses.some(value => value.startsWith('Caché')) ? (statuses.includes('Caché desfasada') ? 'Caché desfasada' : 'Caché')
                    : statuses.length ? 'Respaldo' : 'No disponible';
        commitState({ sourceStatus: { ...state.sourceStatus, [key]: status } });
    }
    if (state.selectedSpotId === spotId) {
        refreshOverallSourceStatus();
        renderDashboard();
    }
}

async function fetchSpotWeatherPair(spot) {
    const fallbackSeries = buildSyntheticWeatherSeries(spot);
    if (!state.weatherData[spot.id]) {
        updateWeatherSpot(spot.id, { met: fallbackSeries, ecmwf: fallbackSeries }, { met: 'Respaldo', ecmwf: 'Respaldo' });
    }
    const metRequest = fetchMetNorwaySeries(spot, fetchJsonWithCache).then(result => {
        updateWeatherSpot(spot.id, { met: result.series }, { met: result.source });
        return result;
    });
    const ecmwfRequest = fetchOpenMeteoSeries(spot, fetchJsonWithCache).then(result => {
        updateWeatherSpot(spot.id, { ecmwf: result.series }, { ecmwf: result.source });
        return result;
    });
    const [metResult, ecmwfResult] = await Promise.allSettled([metRequest, ecmwfRequest]);
    const current = state.weatherData[spot.id];
    if (metResult.status === 'rejected' && ecmwfResult.status === 'fulfilled') {
        updateWeatherSpot(spot.id, { met: ecmwfResult.value.series }, { met: 'Respaldo' });
    } else if (ecmwfResult.status === 'rejected' && metResult.status === 'fulfilled') {
        updateWeatherSpot(spot.id, { ecmwf: metResult.value.series }, { ecmwf: 'Respaldo' });
    } else if (metResult.status === 'rejected' && ecmwfResult.status === 'rejected') {
        updateWeatherSpot(spot.id, { met: current.met?.length ? current.met : fallbackSeries, ecmwf: current.ecmwf?.length ? current.ecmwf : fallbackSeries }, { met: 'Respaldo', ecmwf: 'Respaldo' });
    }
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
        commitState({ weatherData: { ...state.weatherData, [spot.id]: { met: base, ecmwf: base, source: { met: 'Respaldo', ecmwf: 'Respaldo' } } } });
    }
});
if (!state.vegvesenAdvisories.loaded) {
    commitState({ vegvesenAdvisories: {
        loaded: true, error: 'No se pudieron consultar los avisos de Vegvesen. Comprueba la ruta directamente en su web.', items: []
    } });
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
        const result = await fetchVegvesenAdvisories(fetchJsonWithCache);
        const items = result.items.map(item => {
            const translated = translateVegvesenAdvisoryToSpanish(item.rawNo);
            const tunnel = item.rawNo.match(/([A-ZÆØÅa-zæøå0-9-]+tunnel(?:en)?)/i);
            return { ...item, tunnelName: tunnel?.[1] || (item.isTunnel ? item.corridor : ''),
                esText: item.isTunnel && item.isClosed ? `TÚNEL CORTADO (${tunnel?.[1] || item.corridor}): ${translated}` : translated };
        });
        commitState({ sourceStatus: { ...state.sourceStatus, vegvesen: result.source },
            vegvesenAdvisories: { loaded: true, error: null, items, source: result.source } });
    } catch (error) {
        console.warn('No se pudieron cargar avisos de Vegvesen:', error);
        commitState({ sourceStatus: { ...state.sourceStatus, vegvesen: 'No disponible' },
            vegvesenAdvisories: { loaded: true, error: 'No se pudieron consultar los avisos de Vegvesen. Comprueba la ruta directamente en su web.', items: [] } });
    }
}

function evaluateVegvesenRouteAdvisories(originLat, originLon, destLat, destLon, routeWaypoints = []) {
    const roadState = state.vegvesenAdvisories || {};
    const result = BorealRoadEngine.evaluateVegvesenRouteAdvisories(
        roadState.items || [], { lat: originLat, lon: originLon }, { lat: destLat, lon: destLon },
        routeWaypoints, Boolean(roadState.loaded && !roadState.error), roadState.error
    );
    const matched = (roadState.items || []).filter(item => result.matchedAdvisoriesEs.includes(item.esText));
    const matchedAdvisoriesEs = matched.map(item => {
        const translated = translateVegvesenAdvisoryToSpanish(item.rawNo);
        const tunnelMatch = item.rawNo.match(/([A-ZÆØÅa-zæøå0-9-]+tunnel(?:en)?)/i);
        return item.isTunnel && item.severity === 'blocked'
            ? `TÚNEL CORTADO (${tunnelMatch?.[1] || item.corridor}): ${translated}` : translated;
    });
    return { ...result, matchedAdvisoriesEs,
        translatedSummaryEs: matchedAdvisoriesEs.length
            ? `${result.roadStates.length ? `Estado: ${result.roadStates.join(', ')} · ` : ''}${matchedAdvisoriesEs.join(' · ')}${result.routeEstimated ? '' : ' · Proximidad a puntos; trazado sin verificar.'}`
            : result.translatedSummaryEs };
}

    // ==========================================
    // 4. ASTRONOMICAL & AURORA SCORING ENGINE
    // ==========================================
// 4. ASTRONOMICAL & AURORA SCORING ENGINE
// ==========================================
function getSolarState(dateObj, lat, lon) {
    return BorealWeatherCore.getSolarState(dateObj, lat, lon);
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

function getL1Freshness(now = Date.now()) {
    return BorealWeatherCore.getL1Freshness(state.spaceWeather, now);
}

function calculateAuroraViewingScore(spot, weather, now = Date.now()) {
    return BorealWeatherCore.calculateAuroraViewingScore(spot, weather, state.spaceWeather, now);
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
    const selectedWeatherSource = state.weatherData[spot.id]?.source?.[state.weatherProvider === 'ecmwf' ? 'ecmwf' : 'met'];
    document.getElementById('activeWeatherSourcePill').textContent = state.weatherProvider === 'ecmwf'
        ? `Open-Meteo (ECMWF) · ${selectedWeatherSource || 'No disponible'}`
        : state.weatherProvider === 'compare'
            ? `Comparativa · MET ${state.weatherData[spot.id]?.source?.met || 'No disponible'} / ECMWF ${state.weatherData[spot.id]?.source?.ecmwf || 'No disponible'}`
            : `MET Norway (Yr.no) · ${selectedWeatherSource || 'No disponible'}`;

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

function toggleAllDarkSpots() {
    const showAllDarkSpots = !state.showAllDarkSpots;
    commitState({ showAllDarkSpots });
    const button = document.getElementById('showAllDarkSpotsBtn');
    if (button) {
        button.setAttribute('aria-pressed', String(showAllDarkSpots));
        button.textContent = showAllDarkSpots ? 'Volver al modo inteligente' : 'Ver todos los puntos esta noche';
        button.className = showAllDarkSpots
            ? 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 transition cursor-pointer'
            : 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-300 hover:text-white border border-white/10 transition cursor-pointer';
    }
    renderDashboard();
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

    // Compare only the next active night, from the first dark hour through dawn.
    const originWeatherObj = state.weatherData[activeSpot.id];
    const originList = originWeatherObj ? (state.weatherProvider === 'ecmwf' ? originWeatherObj.ecmwf : originWeatherObj.met) : null;
    const originNow = originList?.length
        ? (originList[findStartIndex(originList)] || originList[0])
        : { cloudTotal: 40, cloudLayersAvailable: false, cloudLow: 40, cloudMid: 25, cloudHigh: 20, solar: getSolarState(new Date(), origin.lat, origin.lon), dateObj: new Date() };
    const topCard = document.getElementById('topRecommendedSpotCard');
    const grid = document.getElementById('rankedDarkSpotsGrid');
    const evaluateNightForecast = (weatherList, location, foehnSpotId = '') => {
        const nightEntries = BorealRoadEngine.selectNightWindow(
            weatherList, Date.now(), DARK_SPOT_THRESHOLDS.forecastHours, DARK_SPOT_THRESHOLDS.darknessFactorMin
        );
        const forecastEntries = nightEntries.length ? nightEntries : [];
        let bestForecast = null;
        let bestImmediateForecast = null;

        forecastEntries.forEach(entry => {
            let cloudLow = entry.cloudLow ?? 30;
            if ((foehnSpotId === 'skibotn' || foehnSpotId === 'tamokdalen') && !state.weatherData[foehnSpotId]) {
                cloudLow = Math.max(8, Math.round(cloudLow * 0.58));
            }

            const score = calculateAuroraViewingScore(location, { ...entry, cloudLow }).score;
            const forecast = { score, cloudLow, entry };
            if (!bestForecast || score > bestForecast.score) bestForecast = forecast;
            if (entry.dateObj.getTime() <= Date.now() + DARK_SPOT_THRESHOLDS.immediateDepartureHours * 60 * 60_000
                && (!bestImmediateForecast || score > bestImmediateForecast.score)) bestImmediateForecast = forecast;
        });

        // No night in the forecast means no actionable aurora recommendation.
        return bestForecast
            ? { ...bestForecast, immediateScore: bestImmediateForecast?.score ?? null }
            : { score: 0, cloudLow: 100, entry: weatherList[findStartIndex(weatherList)] || originNow, immediateScore: null };
    };
    const originForecast = evaluateNightForecast(originList?.length ? originList : [originNow], origin);
    const baseOriginProb = originForecast.score;

    if (baseOriginProb >= 65 && !state.showAllDarkSpots) {
        topCard.innerHTML = `
            <div class="space-y-2">
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 inline-block">
                    Buenas condiciones en tu ubicación
                </span>
                <h4 class="text-lg sm:text-xl font-bold text-white">${origin.name}: ${baseOriginProb}% de probabilidad en la próxima noche</h4>
                <p class="text-xs sm:text-sm text-slate-300">
                    Mejor franja prevista: ${formatDayShort(originForecast.entry.dateObj)} ${formatHour(originForecast.entry.dateObj)} · ${originForecast.cloudLow}% de nubes bajas${originForecast.immediateScore == null ? '' : ` · próximas 4 h: ${originForecast.immediateScore}%`}.
                    Como la probabilidad ya es alta (65% o más), no recomendamos desplazarte a otra ubicación.
                </p>
            </div>
        `;
        grid.innerHTML = '';
        return;
    }

    // Determine current zone ('tromso' vs 'lofoten') based on latitude
    // Render immediately with the winter-speed estimate; OSRM enriches the card asynchronously.
    const osrmMetrics = requestDarkSkyRoutes(origin);
    const osrmRoutes = new Map((osrmMetrics?.routes || []).map(route => [route.destinationId, route]));

    const evaluatedSpots = DARK_SKY_SPOTS.map(ds => {
        // Map each dark-sky spot to nearest meteorological dataset
        const weatherKey = state.weatherData[ds.id]
            ? ds.id
            : (ds.zone === 'tromso' ? 'tromso'
                : ds.zone === 'harstad' ? 'harstad'
                    : (ds.id === 'gimsoy' || ds.id === 'haukland' || ds.id === 'austnesfjorden' ? 'svolvaer' : 'reine'));

        const wObj = state.weatherData[weatherKey];
        const wList = wObj ? (state.weatherProvider === 'ecmwf' ? wObj.ecmwf : wObj.met) : null;
        const wNow = wList?.length ? (wList[findStartIndex(wList)] || wList[0]) : { cloudLow: 35, cloudMid: 25, cloudHigh: 20, temp: -3, solar: originNow.solar, dateObj: originNow.dateObj };
        const candidateForecast = evaluateNightForecast(wList?.length ? wList : [wNow], ds, ds.id);
        const bortleMultiplier = ds.bortle <= 2 ? 1.06 : ds.bortle === 3 ? 1.0 : 0.92;
        const spotViewingProb = Math.max(0, Math.min(99, Math.round(candidateForecast.score * bortleMultiplier)));
        const improvementDelta = spotViewingProb - baseOriginProb;

        const osrmRoute = osrmRoutes.get(ds.id);
        const hasOsrmRoute = Number.isFinite(osrmRoute?.durationMinutes) && Number.isFinite(osrmRoute?.distanceKm);
        const distKm = hasOsrmRoute
            ? osrmRoute.distanceKm
            : Math.round(haversineKm(origin.lat, origin.lon, ds.lat, ds.lon) * ds.driveFactor);
        // Fallback assumes a conservative 50 km/h winter average; poor weather adds a small allowance.
        const fallbackDriveMinutes = Math.max(6, Math.round((distKm / DARK_SPOT_THRESHOLDS.winterAverageSpeedKmh) * 60));
        const baseDriveMinutes = hasOsrmRoute ? osrmRoute.durationMinutes : fallbackDriveMinutes;
        const vegvesenEval = evaluateVegvesenRouteAdvisories(origin.lat, origin.lon, ds.lat, ds.lon);
        const weatherDelayMinutes = hasOsrmRoute ? 0 : BorealRoadEngine.estimateWeatherDelayMinutes(candidateForecast.entry);
        const extraDriveMinutes = vegvesenEval.extraMinutes + weatherDelayMinutes;
        const driveMinutes = vegvesenEval.blocked ? 999 : baseDriveMinutes + extraDriveMinutes;
        const windSpeed = Number.isFinite(candidateForecast.entry.windSpeed) ? candidateForecast.entry.windSpeed : null;
        const roadText = `${vegvesenEval.roadStates.join(' ')} ${vegvesenEval.translatedSummaryEs}`;
        const roadCamperCaution = vegvesenEval.roadStates.some(label => ['Hielo', 'Viento', 'Convoy'].includes(label))
            || /nieve|snow|snø|wind|viento|convoy|kolonne|hielo|ice|glatt/i.test(roadText);
        const camperCaution = vegvesenEval.blocked || roadCamperCaution
            || (ds.windExposure === 'alta' && windSpeed != null && windSpeed > DARK_SPOT_THRESHOLDS.highWindMs);

        const appleMapsUrl = buildAppleMapsRouteUrl(origin.lat, origin.lon, ds.lat, ds.lon, ds.name);
        const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${origin.lat},${origin.lon}`)}&destination=${encodeURIComponent(`${ds.lat},${ds.lon}`)}&travelmode=driving`;

        return {
            ...ds,
            distKm,
            baseDriveMinutes,
            extraDriveMinutes,
            roadDelayMinutes: vegvesenEval.extraMinutes,
            weatherDelayMinutes,
            windSpeed,
            camperCaution,
            roadCamperCaution,
            routeSource: hasOsrmRoute ? osrmMetrics.source : 'Estimación',
            routeType: hasOsrmRoute ? 'osrm' : 'estimated',
            blockedByVegvesen: vegvesenEval.blocked,
            vegvesenAvailable: vegvesenEval.available,
            vegvesenRouteEstimated: vegvesenEval.routeEstimated,
            advisoryEs: vegvesenEval.translatedSummaryEs,
            driveMinutes,
            cloudLow: candidateForecast.cloudLow,
            immediateProb: candidateForecast.immediateScore == null ? null : Math.max(0, Math.min(99, Math.round(candidateForecast.immediateScore * bortleMultiplier))),
            temp: candidateForecast.entry.temp,
            bestForecastTime: `${formatDayShort(candidateForecast.entry.dateObj)} ${formatHour(candidateForecast.entry.dateObj)}`,
            viewingProb: spotViewingProb,
            improvementDelta,
            appleMapsUrl,
            googleMapsUrl,
            park4nightUrl: buildPark4nightUrl(ds.lat, ds.lon),
            vegvesenUrl: buildVegvesenRouteUrl(origin, ds)
        };
    });

    // Smart mode requires a meaningful sky improvement, a <=75-minute trip, and no confirmed closure.
    let improvements = state.showAllDarkSpots
        ? [...evaluatedSpots]
        : evaluatedSpots.filter(s => !s.blockedByVegvesen
            && s.driveMinutes <= DARK_SPOT_THRESHOLDS.maxRecommendedDriveMinutes
            && s.improvementDelta >= DARK_SPOT_THRESHOLDS.minimumImprovementPoints);

    improvements.sort(state.showAllDarkSpots
        ? (a, b) => b.viewingProb - a.viewingProb || a.driveMinutes - b.driveMinutes
        : (a, b) => BorealRoadEngine.routeEfficiencyScore(b.improvementDelta, b.driveMinutes)
            - BorealRoadEngine.routeEfficiencyScore(a.improvementDelta, a.driveMinutes)
            || a.driveMinutes - b.driveMinutes
    );

    if (improvements.length === 0) {
        topCard.innerHTML = `
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="space-y-1.5">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 inline-block">
                        ${state.showAllDarkSpots ? 'No hay puntos con ruta disponible' : `Sin alternativa a ≤${DARK_SPOT_THRESHOLDS.maxRecommendedDriveMinutes} min`}
                    </span>
                    <h4 class="text-lg sm:text-xl font-bold text-white">${state.showAllDarkSpots ? 'No hay rutas disponibles para los puntos de la lista.' : `No se encontró una alternativa que mejore al menos ${DARK_SPOT_THRESHOLDS.minimumImprovementPoints} puntos esta noche frente a ${origin.name} (${baseOriginProb}%)`}</h4>
                    <p class="text-xs sm:text-sm text-slate-400">No se muestran avisos de Vegvesen porque no hay un destino recomendado al que asociarlos.</p>
                </div>
            </div>
        `;
        grid.innerHTML = '';
        return;
    }

    const best = improvements[0];
    const camperSuitabilityLabel = best.camperSuitability === 'ideal'
        ? 'Apta camper'
        : best.camperSuitability === 'estrecho' ? 'Espacio justo' : 'Precaución camper';

    topCard.innerHTML = `
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div class="space-y-2 max-w-2xl">
                <div class="flex flex-wrap items-center gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-400 text-slate-950 uppercase tracking-wide">
                        ${state.showAllDarkSpots ? 'Puntos ordenados por cielo esta noche' : 'Recomendación inteligente · ≤' + DARK_SPOT_THRESHOLDS.maxRecommendedDriveMinutes + ' min'}
                    </span>
                    <span title="Ruta calculada por carretera con OSRM; la duración no incluye tráfico en vivo." class="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border ${best.routeType === 'osrm' ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30' : 'bg-amber-500/15 text-amber-200 border-amber-400/30'}">
                        ${best.routeType === 'osrm' ? `Ruta OSRM${best.routeSource?.includes('Caché') ? ' · caché' : ''}` : 'Tiempo estimado · invierno'}
                    </span>
                    <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border ${best.vegvesenAvailable ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' : 'bg-amber-500/15 text-amber-200 border-amber-400/30'}">
                        ${best.vegvesenAvailable ? 'Avisos Vegvesen consultados' : 'Avisos Vegvesen sin verificar'}
                    </span>
                    <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border ${best.camperSuitability === 'ideal' ? 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30' : best.camperSuitability === 'estrecho' ? 'bg-rose-500/15 text-rose-200 border-rose-400/30' : 'bg-amber-500/15 text-amber-200 border-amber-400/30'}">
                        ${camperSuitabilityLabel}
                    </span>
                    ${best.blockedByVegvesen ? '<span class="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-rose-500/15 text-rose-200 border border-rose-400/30">BLOQUEADO</span>' : ''}
                    ${best.camperCaution ? '<span class="text-[11px] font-bold px-2.5 py-0.5 rounded-lg bg-rose-500/15 text-rose-200 border border-rose-400/30">Precaución camper</span>' : ''}
                    <span class="text-xs font-mono font-bold text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-lg border border-emerald-500/30">
                        Prob. noche: ${best.viewingProb}% · ${best.improvementDelta >= 0 ? '+' : ''}${best.improvementDelta} puntos vs. ${baseOriginProb}% en origen
                    </span>
                    <span class="text-xs font-mono text-cyan-300 bg-slate-900/80 px-2.5 py-0.5 rounded-lg border border-white/10">
                        Bortle ${best.bortle} · Nubes bajas: ${best.cloudLow}%
                    </span>
                </div>
                <h4 class="text-xl sm:text-2xl font-extrabold text-white">${best.name}</h4>
                <p class="text-xs text-cyan-200">Mejor franja nocturna: ${best.bestForecastTime}${best.immediateProb == null ? '' : ` · próximas 4 h: ${best.immediateProb}%`}</p>
                <p class="text-xs sm:text-sm text-slate-300">
                    <strong class="text-emerald-300">${best.microclimate}:</strong> ${best.parking}
                </p>
                <p class="text-xs text-slate-300"><strong class="text-emerald-200">Aparcamiento/pernocta:</strong> ${best.overnightNote}</p>
                <p class="text-xs ${best.camperCaution ? 'text-rose-200' : 'text-slate-300'}"><strong>Viento en destino:</strong> ${best.windSpeed == null ? 'sin dato' : best.windSpeed.toFixed(1) + ' m/s'} · exposición ${best.windExposure}${best.windExposure === 'alta' && best.windSpeed > DARK_SPOT_THRESHOLDS.highWindMs ? ' · supera 10 m/s' : ''}</p>
                ${best.blockedByVegvesen ? '<p class="p-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs font-semibold text-rose-200">TRAMO BLOQUEADO según Vegvesen. No inicies el desplazamiento.</p>' : ''}
                ${best.cloudLow > 60 ? `<p class="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200">Aunque mejora frente al origen, ${best.cloudLow}% de nubes bajas puede ocultar la aurora. La probabilidad es una estimación, no una garantía.</p>` : ''}
                <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-xs text-amber-200">
                    <strong class="font-bold text-amber-300">Estado de carretera · avisos cercanos${best.roadDelayMinutes > 0 ? ` · +${best.roadDelayMinutes} min previstos` : ''}:</strong> ${best.advisoryEs} <span class="text-xs text-slate-400">(${best.vegvesenRouteEstimated ? 'corredor vial aproximado' : 'cercanía a puntos relevantes'}; verifica el trazado exacto en Vegvesen)</span>
                </div>
                <div class="flex flex-wrap items-center gap-4 pt-1 text-xs font-mono text-slate-300">
                    <span class="flex items-center gap-1.5 text-emerald-300 font-semibold"><i data-lucide="car" class="w-4 h-4 text-cyan-400"></i> ${best.blockedByVegvesen ? "Ruta bloqueada según Vegvesen · no iniciar desplazamiento" : (best.routeType === "osrm" ? "" : "~") + best.distKm + " km · " + (best.routeType === "osrm" ? "" : "~") + formatDuration(best.driveMinutes) + " " + (best.routeType === "osrm" ? "por carretera" : "estimados") + " desde " + origin.name + (best.weatherDelayMinutes > 0 ? " · meteo +" + best.weatherDelayMinutes + " min" : "")}</span>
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
                ${best.blockedByVegvesen ? '' : '<a href="' + best.googleMapsUrl + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-white/10 text-xs font-semibold transition"><i data-lucide="map" class="w-4 h-4"></i><span>Google Maps</span></a>'}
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

    const secondaryImprovements = state.showAllDarkSpots ? improvements.slice(1) : improvements.slice(1, 5);
    grid.innerHTML = secondaryImprovements.map((item) => `
        <div class="rounded-2xl p-4 bg-slate-900/75 border border-emerald-500/25 flex flex-col justify-between gap-3">
            <div>
                <div class="flex items-center justify-between gap-2 mb-1.5">
                    <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                        ${item.viewingProb}% máx. noche (+${item.improvementDelta} puntos porcentuales vs. origen)
                    </span>
                    <span class="text-xs font-mono font-bold text-cyan-300">
                        Nubes: ${item.cloudLow}%
                    </span>
                </div>
                <h5 class="text-sm font-bold text-white leading-snug">${item.name}</h5>
                <p class="text-[11px] text-slate-400 mt-0.5">${item.regionLabel} · Bortle ${item.bortle}</p>
                <p class="text-[11px] mt-1 ${item.camperCaution ? 'text-rose-200' : 'text-emerald-200'}">${item.camperSuitability === 'ideal' ? 'Apta camper' : item.camperSuitability === 'estrecho' ? 'Espacio justo' : 'Precaución camper'}${item.camperCaution ? ' · Revisar viento/avisos' : ''} · viento ${item.windSpeed == null ? 's/d' : item.windSpeed.toFixed(1) + ' m/s'} · exposición ${item.windExposure}</p>
                <p class="text-[11px] text-slate-400 mt-1">${item.overnightNote}</p>
                <p class="text-[11px] text-cyan-200 mt-1">Mejor franja: ${item.bestForecastTime}${item.immediateProb == null ? '' : ` · próximas 4 h: ${item.immediateProb}%`}</p>
                <p class="text-[11px] text-amber-200/90 mt-2 line-clamp-2">Vegvesen${item.roadDelayMinutes > 0 ? ` · +${item.roadDelayMinutes} min previstos` : ''}: ${item.advisoryEs}</p>
            </div>

            <div class="pt-2.5 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span class="text-[11px] font-mono text-emerald-300">${item.routeType === 'osrm' ? '' : '~'}${item.distKm} km · ${item.routeType === 'osrm' ? '' : '~'}${formatDuration(item.driveMinutes)} · ${item.routeType === 'osrm' ? 'OSRM' : 'estimado'}</span>
                <div class="flex flex-wrap items-center gap-2">
                    <a href="${item.park4nightUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-[11px] font-semibold transition">
                        <i data-lucide="map-pin" class="w-3 h-3"></i>
                        <span>Park4night</span>
                    </a>
                    <a href="${item.vegvesenUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-[11px] font-semibold transition">
                        <i data-lucide="route" class="w-3 h-3"></i>
                        <span>Vegvesen</span>
                    </a>
                    ${item.blockedByVegvesen ? '<span class="text-[10px] font-bold text-rose-200">BLOQUEADO · no iniciar ruta</span>' : '<a href="' + item.appleMapsUrl + '" target="_blank" rel="noopener noreferrer" class="text-[11px] font-semibold text-slate-200 hover:text-white">Apple Maps ↗</a>'}
                    ${item.blockedByVegvesen ? '' : '<a href="' + item.googleMapsUrl + '" target="_blank" rel="noopener noreferrer" class="text-[11px] font-semibold text-slate-200 hover:text-white">Google Maps ↗</a>'}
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
                <div class="spot-comparison-bars" aria-label="Comparativa visual de cielo y probabilidad">
                    <div class="spot-comparison-bars__row" title="Nubosidad baja actual">
                        <span>Nubes</span><i><b class="${nowEntry.cloudLow <= 25 ? 'is-clear' : nowEntry.cloudLow >= 65 ? 'is-cloudy' : ''}" style="width:${Math.max(0, Math.min(100, nowEntry.cloudLow))}%"></b></i>
                    </div>
                    <div class="spot-comparison-bars__row" title="Pico de probabilidad estimada durante las próximas 12 horas">
                        <span>Aurora</span><i><b class="is-aurora" style="width:${best12Score}%"></b></i>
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

// Chart renderer is imported from ./forecast-chart.js

// Map renderer is imported from ./forecast-map.js

function renderLocationTabs() {
    const container = document.getElementById('locationTabs');
    if (!container) return;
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
            <i data-lucide="search" class="w-3.5 h-3.5"></i>
            <span>Buscar localidad</span>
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
    commitState({ selectedSpotId: spotId, userGps: null });
    document.getElementById('gpsBtnLabel').textContent = 'Mi ubicación';
    document.getElementById('gpsLocateBtn').classList.remove('bg-emerald-500/20', 'text-emerald-300', 'border-emerald-500/40');
    renderLocationTabs();
    renderDashboard();
    nowcastController?.refresh();
    refreshIcons();
}

function toggleCustomCoordsBar() {
    const bar = document.getElementById('customCoordsBar');
    bar.classList.toggle('hidden');
}

function setupNorwegianPlaceSearch() {
    const input = document.getElementById('customNameInput');
    const suggestions = document.getElementById('customPlaceSuggestions');
    const applyButton = document.getElementById('customPlaceApply');
    if (!input || input.dataset.searchReady) return;
    input.dataset.searchReady = 'true';

    const closeSuggestions = () => {
        suggestions.classList.add('hidden');
        input.setAttribute('aria-expanded', 'false');
    };
    const choosePlace = place => {
        selectedPlace = place;
        input.value = place.name;
        applyButton.disabled = false;
        document.getElementById('customPlaceSearchStatus').textContent = `Seleccionado: ${place.name}${place.municipality ? ` · ${place.municipality}` : ''}${place.county ? `, ${place.county}` : ''}`;
        closeSuggestions();
    };
    const renderSuggestions = places => {
        placeSearchResults = places;
        suggestions.replaceChildren();
        if (!places.length) {
            suggestions.classList.add('hidden');
            input.setAttribute('aria-expanded', 'false');
            document.getElementById('customPlaceSearchStatus').textContent = 'No se encontraron localidades con ese nombre.';
            return;
        }
        places.forEach((place, index) => {
            const option = document.createElement('button');
            option.type = 'button';
            option.className = 'custom-place-option';
            option.id = `customPlaceOption${index}`;
            option.setAttribute('role', 'option');
            option.setAttribute('aria-selected', 'false');
            const primary = document.createElement('strong');
            primary.textContent = place.name;
            const secondary = document.createElement('small');
            secondary.textContent = [place.municipality, place.county, place.type].filter(Boolean).join(' · ');
            option.append(primary, secondary);
            option.addEventListener('click', () => choosePlace(place));
            suggestions.append(option);
        });
        suggestions.classList.remove('hidden');
        input.setAttribute('aria-expanded', 'true');
        document.getElementById('customPlaceSearchStatus').textContent = `${places.length} sugerencias de Kartverket. Elige una para fijar sus coordenadas.`;
    };

    input.addEventListener('input', () => {
        selectedPlace = null;
        applyButton.disabled = true;
        const query = input.value.trim();
        if (placeSearchTimer) clearTimeout(placeSearchTimer);
        if (placeSearchController) placeSearchController.abort();
        placeSearchResults = [];
        suggestions.replaceChildren();
        closeSuggestions();
        const status = document.getElementById('customPlaceSearchStatus');
        if (query.length < 2) {
            status.textContent = 'Escribe al menos 2 letras para buscar en Noruega.';
            return;
        }
        status.textContent = 'Buscando localidades…';
        placeSearchTimer = setTimeout(async () => {
            const controller = new AbortController();
            placeSearchController = controller;
            try {
                const places = await searchNorwegianPlaces(query, { signal: controller.signal });
                if (!controller.signal.aborted && input.value.trim() === query) renderSuggestions(places);
            } catch (error) {
                if (error.name === 'AbortError') return;
                status.textContent = 'No se pudo consultar Kartverket. Comprueba la conexión e inténtalo de nuevo.';
                console.warn('Búsqueda de localidades Kartverket:', error);
            }
        }, 250);
    });
    input.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown' && placeSearchResults.length) {
            event.preventDefault();
            suggestions.querySelector('[role="option"]')?.focus();
        } else if (event.key === 'Enter' && placeSearchResults.length && !selectedPlace) {
            event.preventDefault();
            choosePlace(placeSearchResults[0]);
        } else if (event.key === 'Escape') closeSuggestions();
    });
    input.addEventListener('focus', () => {
        if (placeSearchResults.length && !selectedPlace) {
            suggestions.classList.remove('hidden');
            input.setAttribute('aria-expanded', 'true');
        }
    });
    document.addEventListener('click', event => {
        if (!event.target.closest('.custom-place-field')) closeSuggestions();
    });
}

async function applyCustomLocation() {
    if (!selectedPlace) {
        showToast('Busca y selecciona una localidad de la lista para continuar.');
        return;
    }
    const { name, lat, lon, municipality, county } = selectedPlace;

    const customSpot = {
        id: 'custom',
        name,
        region: [municipality, county].filter(Boolean).join(' · ') || 'Noruega',
        lat,
        lon,
        tip: 'Localidad seleccionada en el registro nacional de lugares de Noruega.'
    };
    commitState({ customSpot, selectedSpotId: 'custom' });
    document.getElementById('customCoordsBar').classList.add('hidden');

    await fetchSpotWeatherPair(state.customSpot);
    renderLocationTabs();
    renderDashboard();
    nowcastController?.refresh();
    refreshIcons();
    showToast(`Analizando pronóstico y rutas desde ${name}.`);
}

function setWeatherProvider(provider) {
    commitState({ weatherProvider: provider });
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
    commitState({ timelineFilter: filter });
    const nightBtn = document.getElementById('filterNightBtn');
    const allBtn = document.getElementById('filterAllBtn');

    if (filter === 'night') {
        nightBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 transition cursor-pointer';
        allBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer';
    } else {
        allBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 text-slate-950 transition cursor-pointer';
        nightBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white transition cursor-pointer';
    }
    const spot = getActiveSpot();
    const spotWeather = state.weatherData[spot.id];
    const primary = spotWeather ? (state.weatherProvider === 'ecmwf' ? spotWeather.ecmwf : spotWeather.met) : buildSyntheticWeatherSeries(spot);
    const ecmwf = spotWeather?.ecmwf || primary;
    renderHourlyTimeline(primary, ecmwf, findStartIndex(primary));
    refreshIcons();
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
            : status === 'offline'
                ? 'w-2 h-2 rounded-full bg-slate-500'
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


export const inlineActions = {
    useDeviceGps, setWeatherProvider, refreshAllData, applyCustomLocation,
    toggleAllDarkSpots, setTimelineFilter, handleOvationImageError,
    exportRouteToAppleMaps, copyCoords, selectSpot, toggleCustomCoordsBar
};
