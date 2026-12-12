import { ARCTIC_SPOTS } from '../config.js';

const haversineKm = (lat1, lon1, lat2, lon2) => {
    const rad = value => value * Math.PI / 180;
    const dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
export function createAuroraForecastMap({ state, formatDayShort, formatHour, calculateAuroraViewingScore, getKpAtTime }) {
    let auroraForecastMapInstance = null;
    let auroraForecastMapZones = [];
    let auroraForecastMapMarkers = null;
    let auroraForecastMapBaseDate = null;
    let auroraForecastMapMode = 'aurora';
    let lastMapRenderKey = null;
    let mapControlsBound = false;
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

function getAuroraPillStatus(score) {
    if (score >= 65) return 'favorable';
    if (score >= 35) return 'moderate';
    return 'low';
}

function getCloudPillStatus(cloudLow) {
    if (cloudLow <= 25) return 'clear';
    if (cloudLow <= 60) return 'mixed';
    return 'cloudy';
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
        legendTitle.textContent = 'Probabilidad';
        legendMin.textContent = '0%';
        legendMax.textContent = '100%';
        legendGradient.style.background = 'linear-gradient(90deg, #312e81, #7c3aed, #d946ef, #facc15)';
        legendHint.textContent = 'Verde = alta · aro blanco = seleccionado · oro = mejor';
    } else {
        legendTitle.textContent = 'Nubosidad baja';
        legendMin.textContent = '0%';
        legendMax.textContent = '100%';
        legendGradient.style.background = 'linear-gradient(90deg, #059669, #f59e0b, #e11d48)';
        legendHint.textContent = 'Verde = limpio · aro blanco = seleccionado · oro = mejor';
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
    if (!mapControlsBound) {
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
    mapControlsBound = true;
    }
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
    const renderKey = [targetDate.getTime(), auroraForecastMapMode, state.weatherProvider, state.forecastUpdatedAt?.getTime(), state.dataRevision, state.spaceWeather.currentKp, state.spaceWeather.bz, state.selectedSpotId].join(':');
    if (renderKey === lastMapRenderKey) return;
    lastMapRenderKey = renderKey;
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

    const best = observations.reduce((top, item) => isCloudMode
        ? (item.cloudLow < top.cloudLow ? item : top)
        : (item.score > top.score ? item : top));

    auroraForecastMapMarkers.clearLayers();
    observations.forEach(({ spot, entry, kp, cloudLow, score }) => {
        const selected = spot.id === state.selectedSpotId;
        const isBest = spot.id === best.spot.id;
        const status = isCloudMode ? getCloudPillStatus(cloudLow) : getAuroraPillStatus(score);
        const metric = isCloudMode ? cloudLow : score;
        const pillMarkup = isCloudMode
            ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 12.2h7.1a2.5 2.5 0 0 0 .2-5 3.7 3.7 0 0 0-7.1-.4 2.8 2.8 0 0 0-.2 5.4Z"/></svg>'
            : '<i aria-hidden="true"></i>';
        const icon = L.divIcon({
            className: 'aurora-map-marker-icon',
            html: `<span class="aurora-map-pill aurora-map-pill--${isCloudMode ? 'clouds' : 'aurora'} aurora-map-pill--${status}${selected ? ' is-selected' : ''}${isBest ? ' is-best' : ''}" aria-label="${spot.name}: ${isCloudMode ? 'nubosidad baja' : 'probabilidad auroral'} ${metric}%">${pillMarkup}<b>${metric}%</b></span>`,
            iconSize: [68, 30],
            iconAnchor: [34, 15]
        });
        const marker = L.marker([spot.lat, spot.lon], {
            icon,
            keyboard: true,
            zIndexOffset: selected ? 1200 : isBest ? 800 : 0,
            title: spot.name
        });
        marker.bindTooltip(spot.name, { direction: 'top', offset: [0, -13], className: 'aurora-map-tooltip' });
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
    return renderAuroraForecastMap;
}
