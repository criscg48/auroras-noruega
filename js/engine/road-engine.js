import { DARK_SPOT_THRESHOLDS, ROAD_THRESHOLDS } from '../config.js';
import { matchVegvesenAdvisories, distanceToPolylineKm } from './weather-core.js';

const haversineKm = (lat1, lon1, lat2, lon2) => {
    const rad = value => value * Math.PI / 180;
    const dLat = rad(lat2 - lat1); const dLon = rad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const ARCTIC_ROAD_NETWORK = {
    nodes: {
        tromsø: [69.6492, 18.9553], kvaløya: [69.7000, 18.7500], eidkjosen: [69.6500, 18.7500],
        kaldfjord: [69.6942, 18.6186], kattfjord: [69.6800, 18.4200], sommarøy: [69.6336, 18.0014],
        nordkjosbotn: [69.2180, 19.5600], heia: [69.1300, 19.5000], tamok: [69.1667, 19.6500],
        oteren: [69.2700, 19.8800], skibotn: [69.3911, 20.2675],
        svolvær: [68.2342, 14.5683], kabelvåg: [68.2100, 14.4800], henningsvær: [68.1525, 14.2055],
        gimsøy: [68.3292, 14.1561], leknes: [68.1475, 13.6115], haukland: [68.1997, 13.5289],
        flakstad: [68.1058, 13.2847], reine: [67.9324, 13.0897], hamnøy: [67.9464, 13.1311],
        harstad: [68.7983, 16.5410], tjeldsundbrua: [68.6263, 16.5926], tjeldsund: [68.5000, 16.5000],
        fiskebøl: [68.4200, 14.9700], austnesfjorden: [68.31497, 14.71419]
    },
    edges: [
        ['tromsø','kvaløya'],['kvaløya','eidkjosen'],['eidkjosen','kaldfjord'],['kaldfjord','kattfjord'],['kattfjord','sommarøy'],
        ['tromsø','nordkjosbotn'],['nordkjosbotn','heia'],['heia','tamok'],['nordkjosbotn','oteren'],['oteren','skibotn'],
        ['harstad','tjeldsundbrua'],['tjeldsundbrua','tjeldsund'],['tjeldsund','fiskebøl'],['fiskebøl','svolvær'],
        ['svolvær','kabelvåg'],['kabelvåg','henningsvær'],['kabelvåg','austnesfjorden'],['austnesfjorden','gimsøy'],['gimsøy','leknes'],
        ['leknes','haukland'],['leknes','flakstad'],['flakstad','reine'],['reine','hamnøy']
    ]
};

/** Return the first active night in the upcoming forecast, stopping at dawn. */
function selectNightWindow(weatherList, now = Date.now(), maxHours = DARK_SPOT_THRESHOLDS.forecastHours, darknessFactorMin = DARK_SPOT_THRESHOLDS.darknessFactorMin) {
    if (!Array.isArray(weatherList) || !weatherList.length) return [];
    const startIndex = weatherList.findIndex(item => item?.dateObj instanceof Date && item.dateObj.getTime() >= now - 30 * 60_000);
    const from = startIndex < 0 ? 0 : startIndex;
    const entries = weatherList.slice(from, from + maxHours);
    const firstDarkIndex = entries.findIndex(item => (item?.solar?.darknessFactor ?? 0) >= darknessFactorMin);
    if (firstDarkIndex < 0) return [];

    const night = [];
    for (let index = firstDarkIndex; index < entries.length; index++) {
        const item = entries[index];
        if ((item?.solar?.darknessFactor ?? 0) < darknessFactorMin) break;
        night.push(item);
    }
    return night;
}

/** Conservative delay estimates for active convoy, ice, wind and general warnings. */
function estimateVegvesenDelayMinutes(roadStates = [], advisoryTexts = []) {
    const states = new Set(roadStates);
    const text = advisoryTexts.join(' ');
    let minutes = 0;
    if (states.has('Convoy') || /convoy|kolonne|kolonnekjøring/i.test(text)) minutes += 30;
    if (states.has('Hielo') || /ice|icy|slippery|glatt|is på/i.test(text)) minutes += 15;
    if (states.has('Viento') || /wind|vind|kastevind/i.test(text)) minutes += 15;
    if (states.has('Precaución') && minutes === 0) minutes += 10;
    return Math.min(60, minutes);
}

/** Add a modest winter-weather allowance when forecast conditions can slow a road trip. */
function estimateWeatherDelayMinutes(weather = {}) {
    const precipitation = Number(weather.precip) || 0;
    const windSpeed = Number(weather.windSpeed) || 0;
    if (precipitation >= 2 || windSpeed >= 20) return 20;
    if (precipitation >= 0.5 || windSpeed >= 12) return 10;
    return 0;
}

function routeEfficiencyScore(improvementPoints, driveMinutes, timePenaltyPerMinute = DARK_SPOT_THRESHOLDS.timePenaltyPerMinute) {
    return Number(improvementPoints) - Number(driveMinutes) * timePenaltyPerMinute;
}
function buildEstimatedRoadRoute(origin, destination, extraWaypoints = []) {
    if (extraWaypoints.length >= 2) return [origin, ...extraWaypoints, destination];
    const nodes = ARCTIC_ROAD_NETWORK.nodes;
    const nearest = point => Object.entries(nodes).map(([id, ll]) => ({ id, distance: haversineKm(point.lat, point.lon, ll[0], ll[1]) }))
        .sort((a,b) => a.distance - b.distance)[0];
    const from = nearest(origin), to = nearest(destination);
    if (from.distance > ROAD_THRESHOLDS.routeSnapKm || to.distance > ROAD_THRESHOLDS.routeSnapKm) return [];
    const graph = new Map(Object.keys(nodes).map(id => [id, []]));
    ARCTIC_ROAD_NETWORK.edges.forEach(([a,b]) => {
        const [alat,alon] = nodes[a], [blat,blon] = nodes[b];
        const distance = haversineKm(alat,alon,blat,blon);
        graph.get(a).push({ id:b, distance }); graph.get(b).push({ id:a, distance });
    });
    const distances = new Map([[from.id,0]]), previous = new Map(), pending = new Set(graph.keys());
    while (pending.size) {
        let current = null;
        for (const id of pending) if (current === null || (distances.get(id) ?? Infinity) < (distances.get(current) ?? Infinity)) current = id;
        if (current === to.id || !Number.isFinite(distances.get(current))) break;
        pending.delete(current);
        for (const edge of graph.get(current)) {
            const next = distances.get(current) + edge.distance;
            if (next < (distances.get(edge.id) ?? Infinity)) { distances.set(edge.id,next); previous.set(edge.id,current); }
        }
    }
    if (from.id !== to.id && !previous.has(to.id)) return [];
    const path = [to.id]; while (path[0] !== from.id) { const prev = previous.get(path[0]); if (!prev) return []; path.unshift(prev); }
    return [origin, ...path.map(id => ({ lat:nodes[id][0], lon:nodes[id][1] })), destination];
}
function evaluateVegvesenRouteAdvisories(advisories, origin, destination, routeWaypoints = [], available = true, error = null) {
    const route = buildEstimatedRoadRoute(origin, destination, routeWaypoints);
    const relevant = route.length >= 2
        ? matchVegvesenAdvisories(advisories, route, ROAD_THRESHOLDS.corridorMatchKm)
        : advisories.filter(item => (item.coordinates?.length ? item.coordinates : [[item.lon,item.lat]])
            .some(([lon,lat]) => haversineKm(lat,lon,origin.lat,origin.lon) <= ROAD_THRESHOLDS.endpointNoticeKm || haversineKm(lat,lon,destination.lat,destination.lon) <= ROAD_THRESHOLDS.endpointNoticeKm));
    const routeVerified = route.length >= 2;
    const blockedItems = routeVerified ? relevant.filter(item => item.severity === 'blocked'
        && (item.coordinates?.length ? item.coordinates : [[item.lon,item.lat]])
            .some(([lon,lat]) => distanceToPolylineKm(lat,lon,route) <= ROAD_THRESHOLDS.confirmedClosureKm)) : [];
    const closedTunnels = relevant.filter(item => item.severity === 'blocked' && item.isTunnel)
        .map(item => item.tunnelName || item.corridor || 'Túnel');
    const statusLabels = [...new Set(relevant.map(item => item.roadState).filter(Boolean))];
    return {
        extraMinutes: estimateVegvesenDelayMinutes(statusLabels, relevant.map(item => item.rawNo || item.esText || item.text || '')),
        blocked: blockedItems.length > 0,
        closedTunnels,
        available,
        roadStates: statusLabels,
        routeEstimated: routeVerified,
        translatedSummaryEs: relevant.length
            ? `${statusLabels.length ? `Estado: ${statusLabels.join(', ')} · ` : ''}${relevant.map(item => item.esText).join(' · ')}${routeVerified ? '' : ' · Proximidad a puntos; trazado sin verificar.'}`
            : (available ? (routeVerified ? 'Sin avisos activos en el corredor vial aproximado.' : 'Sin avisos en las cercanías de origen o destino; no se pudo aproximar el trazado.') : error || 'Avisos de carretera no disponibles.'),
        matchedAdvisoriesEs: relevant.map(item => item.esText)
    };
}


export {
    buildEstimatedRoadRoute, evaluateVegvesenRouteAdvisories,
    selectNightWindow, estimateVegvesenDelayMinutes,
    estimateWeatherDelayMinutes, routeEfficiencyScore
};
