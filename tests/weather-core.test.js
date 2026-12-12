import test from 'node:test';
import assert from 'node:assert/strict';
import * as Core from '../js/engine/weather-core.js';
import { parseKpForecast } from '../js/services/noaa-service.js';
import { buildEstimatedRoadRoute } from '../js/engine/road-engine.js';

const tromsø = { id: 'tromso', lat: 69.6492, lon: 18.9553 };

test('getSolarState models high-latitude winter darkness and rejects invalid coordinates', () => {
    const winter = Core.getSolarState(new Date('2026-01-15T23:00:00Z'), tromsø.lat, tromsø.lon);
    const summer = Core.getSolarState(new Date('2026-06-21T12:00:00Z'), tromsø.lat, tromsø.lon);
    assert.equal(winter.darknessFactor, 1);
    assert.equal(summer.darknessFactor, 0);
    assert.throws(() => Core.getSolarState(new Date(), 91, 0), RangeError);
});

test('solar calculation uses the same UTC instant regardless of input offset', () => {
    const a = Core.getSolarState(new Date('2026-02-01T22:00:00Z'), tromsø.lat, tromsø.lon);
    const b = Core.getSolarState(new Date('2026-02-01T23:00:00+01:00'), tromsø.lat, tromsø.lon);
    assert.equal(a.altitudeDeg, b.altitudeDeg);
    assert.equal(a.darknessFactor, b.darknessFactor);
});

test('cloud normalization clamps values and marks layer availability accurately', () => {
    const layers = Core.normalizeCloudLayers({ cloudTotal: 80, cloudLow: 120, cloudMid: 40, cloudHigh: -5 });
    assert.deepEqual(layers, { cloudTotal: 80, cloudLayersAvailable: true, cloudLow: 100, cloudMid: 40, cloudHigh: 0 });
    const totalOnly = Core.normalizeCloudLayers({ cloudTotal: 72, cloudLow: null, cloudMid: null, cloudHigh: null });
    assert.equal(totalOnly.cloudLayersAvailable, false);
    assert.equal(totalOnly.cloudTotal, 72);
    assert.equal(Core.cloudFactor({ cloudTotal: 100 }), 0);
});

test('multiplicative probability responds to clouds and darkness as hard visibility filters', () => {
    const now = Date.parse('2026-01-15T23:00:00Z');
    const weather = { dateObj: new Date(now), cloudLayersAvailable: true, cloudLow: 0, cloudMid: 0, cloudHigh: 0, solar: { darknessFactor: 1 } };
    const kpForecast = [{ time: new Date(now), kp: 3 }];
    const open = Core.calculateAuroraViewingScore(tromsø, weather, { currentKp: 3, kpForecast }, now);
    const overcast = Core.calculateAuroraViewingScore(tromsø, { ...weather, cloudLow: 100 }, { currentKp: 3, kpForecast }, now);
    const daylight = Core.calculateAuroraViewingScore(tromsø, { ...weather, solar: { darknessFactor: 0 } }, { currentKp: 3, kpForecast }, now);
    assert.ok(open.score > 0);
    assert.equal(overcast.score, 0);
    assert.equal(daylight.score, 0);
    assert.ok(overcast.reason.includes('nubes bajas'));
});

test('NOAA rows normalize, discard inactive and physically invalid values, and flag old samples', () => {
    const now = Date.now();
    const rows = [
        ['time_tag','bz_gsm','active'],
        [new Date(now - 3 * 60000).toISOString(), '-6.2', true],
        [new Date(now - 2 * 60000).toISOString(), '9.1', false],
        [new Date(now - 1 * 60000).toISOString(), '999', true]
    ];
    const normalized = Core.normalizeNoaaRows(rows, ['time_tag','bx','by','bz_gsm']);
    const selected = Core.latestNoaaSample(normalized, 'mag', now);
    assert.equal(selected.value, -6.2);
    assert.equal(selected.fresh, true);
    const old = Core.latestNoaaSample([{ time_tag: new Date(now - 70 * 60000).toISOString(), bz_gsm: -4 }], 'mag', now);
    assert.equal(old.fresh, false);
});

test('NOAA isolated spike is rejected in favor of the stable preceding sample', () => {
    const now = Date.now();
    const rows = [2, 1, 0, -1, 90].map((bz, index) => ({
        time_tag: new Date(now - (4 - index) * 60000).toISOString(), bz_gsm: bz, active: true
    }));
    assert.equal(Core.latestNoaaSample(rows, 'mag', now).value, -1);
});

test('wind samples enforce speed and density bounds', () => {
    const now = Date.now();
    const result = Core.latestNoaaSample([
        { time_tag: new Date(now).toISOString(), proton_speed: 450, proton_density: 900 },
        { time_tag: new Date(now - 60000).toISOString(), proton_speed: 520, proton_density: 6 }
    ], 'wind', now);
    assert.equal(result.value, 520);
});

test('Kp/Bz nowcast degrades stale L1 weight and returns to forecast when too old', () => {
    const now = Date.parse('2026-01-15T23:00:00Z');
    const forecast = [{ time: new Date(now), kp: 2 }];
    const base = { currentKp: 2, kpForecast: forecast, bz: -10, windSpeed: 620, density: 5 };
    const at35 = Core.calculateAuroraViewingScore(tromsø, { dateObj: new Date(now), cloudTotal: 0, solar: { darknessFactor: 1 } }, {
        ...base, magTime: new Date(now - 35 * 60000), windTime: new Date(now - 35 * 60000)
    }, now);
    const at50 = Core.calculateAuroraViewingScore(tromsø, { dateObj: new Date(now), cloudTotal: 0, solar: { darknessFactor: 1 } }, {
        ...base, magTime: new Date(now - 50 * 60000), windTime: new Date(now - 50 * 60000)
    }, now);
    assert.equal(at35.mode, 'nowcast-degraded');
    assert.ok(at35.factors.l1Weight > 0 && at35.factors.l1Weight < 1);
    assert.equal(at50.mode, 'forecast');
});

test('custom coordinates accept decimal comma but reject empty values', () => {
    assert.equal(Core.parseCoordinateInput('69,6492'), 69.6492);
    assert.ok(Number.isNaN(Core.parseCoordinateInput('')));
});

test('Vegvesen filters out points near a straight chord but far from the routed road polyline', () => {
    const route = [{ lat: 69, lon: 18 }, { lat: 69.2, lon: 18 }, { lat: 69.2, lon: 18.5 }];
    const advisories = [
        { id: 'on-route', coordinates: [[18.25, 69.2]], severity: 'warning' },
        { id: 'chord-only', coordinates: [[18.25, 69.1]], severity: 'blocked' }
    ];
    const found = Core.matchVegvesenAdvisories(advisories, route, 2);
    assert.deepEqual(found.map(item => item.id), ['on-route']);
    assert.equal(Core.isSupportedVegvesenCoordinate(69.7, 18.9), true);
    assert.equal(Core.isSupportedVegvesenCoordinate(60, 18), false);
});

test('Vegvesen parser extracts GeoJSON geometry, filters the region, and classifies road states', () => {
    const parsed = Core.parseVegvesenMessages([
        { id: 'closed', trafficManagement: 'roadClosed', location: { geometry: { coordinates: [[18.9,69.6],[19.0,69.7]] }, isInTunnel: true }, publicCommentDescription: 'E8 stengt tunnel' },
        { id: 'outside', geometry: { type: 'Point', coordinates: [10, 60] }, publicCommentDescription: 'road closed' },
        { id: 'convoy', geometry: { type: 'Point', coordinates: [18.8,69.8] }, publicCommentDescription: 'kolonnekjøring' }
    ]);
    assert.deepEqual(parsed.map(item => item.message.id), ['closed', 'convoy']);
    assert.equal(parsed[0].severity, 'blocked');
    assert.equal(parsed[0].roadState, 'Corte');
    assert.equal(parsed[1].roadState, 'Convoy');
});


test('Kp forecast parser rejects invalid timestamps and values outside 0–9', () => {
    const rows = [
        ['time_tag','kp','observed'],
        ['2026-01-15 23:00:00','3.3','predicted'],
        ['not-a-date','4','predicted'],
        ['2026-01-15 23:00:00','12','predicted']
    ];
    const parsed = parseKpForecast(rows);
    assert.equal(parsed.length, 1);
    assert.equal(parsed[0].kp, 3.3);
});

test('known Arctic route uses intermediate road nodes instead of the direct chord', () => {
    const path = buildEstimatedRoadRoute(tromsø, { lat: 69.6336, lon: 18.0014 });
    assert.ok(path.length > 3);
    assert.ok(path.some(point => Math.abs(point.lon - 18.42) < 0.02));
    assert.equal(path[0], tromsø);
});
