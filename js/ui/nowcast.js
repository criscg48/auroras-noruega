import { fetchNowcast } from '../services/noaa-nowcast.js';

const LEVELS = {
    low: { label: 'Baja', color: '#91a2b3', hint: 'Señal inminente débil o incompleta' },
    moderate: { label: 'Moderada', color: '#e5bd70', hint: 'Condiciones favorables; sigue la evolución' },
    high: { label: 'Alta', color: '#72d6b1', hint: 'Señal favorable para actividad inminente' }
};
export function createNowcast({ getLocation }) {
    let timer = null;
    let busy = false;
    let refreshPending = false;
    let latest = null;
    const root = document.getElementById('nowcastCard');
    if (!root) return { refresh: () => {}, stop: () => {} };

    function drawChart(samples = [], predictions = [], now = Date.now()) {
        const canvas = document.getElementById('nowcastChart');
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        if (!rect.width) return;
        const scale = window.devicePixelRatio || 1;
        canvas.width = Math.round(rect.width * scale);
        canvas.height = Math.round(rect.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.scale(scale, scale);
        const width = rect.width, height = rect.height;
        const pad = { left: 34, right: 8, top: 10, bottom: 20 };
        const plotWidth = width - pad.left - pad.right, plotHeight = height - pad.top - pad.bottom;
        const values = [...samples, ...predictions].map(item => item.bz);
        const extent = Math.max(10, ...values.map(Math.abs));
        const min = -extent, max = extent;
        const y = value => pad.top + (max - value) / (max - min) * plotHeight;
        const start = now - 60 * 60_000;
        const end = predictions.length ? predictions.at(-1).time.getTime() : now;
        const span = Math.max(1, end - start);
        const x = time => pad.left + (time - start) / span * plotWidth;
        const zero = y(0);
        ctx.font = '10px "DM Mono", monospace';
        ctx.fillStyle = '#7f9085';
        ctx.fillText(`${max.toFixed(0)}`, 2, pad.top + 4);
        ctx.fillText('0', 17, zero + 3);
        ctx.fillText(`${min.toFixed(0)}`, 2, pad.top + plotHeight);
        ctx.strokeStyle = 'rgba(255,255,255,.28)';
        ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(pad.left, zero); ctx.lineTo(width - pad.right, zero); ctx.stroke(); ctx.setLineDash([]);
        if (!samples.length) {
            ctx.fillStyle = '#829187';
            ctx.textAlign = 'center';
            if (!predictions.length) ctx.fillText('Sin lecturas recientes de Bz', pad.left + plotWidth / 2, pad.top + plotHeight / 2);
            ctx.textAlign = 'start';
        }
        const nowX = x(now);
        if (predictions.length) {
            ctx.fillStyle = 'rgba(232,166,94,.035)';
            ctx.fillRect(nowX, pad.top, width - pad.right - nowX, plotHeight);
        }
        if (samples.length) {
            ctx.beginPath();
            samples.forEach((item, index) => {
                const pointX = x(item.time.getTime());
                if (!index) ctx.moveTo(pointX, y(item.bz)); else ctx.lineTo(pointX, y(item.bz));
            });
            ctx.strokeStyle = '#72d6b1'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
            if (samples.length === 1) {
                ctx.beginPath(); ctx.arc(x(samples[0].time.getTime()), y(samples[0].bz), 3, 0, Math.PI * 2);
                ctx.fillStyle = '#72d6b1'; ctx.fill();
            }
        }
        if (predictions.length) {
            ctx.beginPath();
            const lastObserved = samples.at(-1);
            if (lastObserved) ctx.moveTo(x(lastObserved.time.getTime()), y(lastObserved.bz));
            predictions.forEach((item, index) => {
                const pointX = x(item.time.getTime());
                if (!index && !lastObserved) ctx.moveTo(pointX, y(item.bz)); else ctx.lineTo(pointX, y(item.bz));
            });
            ctx.strokeStyle = '#e8a65e'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
            if (predictions.length === 1) {
                ctx.beginPath(); ctx.arc(x(predictions[0].time.getTime()), y(predictions[0].bz), 3, 0, Math.PI * 2);
                ctx.fillStyle = '#e8a65e'; ctx.fill();
            }
            ctx.strokeStyle = 'rgba(232,166,94,.5)'; ctx.setLineDash([3, 4]);
            ctx.beginPath(); ctx.moveTo(nowX, pad.top); ctx.lineTo(nowX, pad.top + plotHeight); ctx.stroke(); ctx.setLineDash([]);
        }
        ctx.fillStyle = '#819187';
        ctx.fillText('hace 60 min', pad.left, height - 3);
        if (predictions.length) {
            ctx.fillText('ahora', Math.min(width - 48, nowX + 4), pad.top + 10);
            ctx.fillText(`+${Math.round((end - now) / 60_000)} min`, width - 47, height - 3);
        } else ctx.fillText('ahora', width - 38, height - 3);
    }

    function paint(data, location) {
        latest = data;
        const complete = data.magnetic?.bz != null && data.wind && data.probability != null;
        const level = LEVELS[data.level];
        root.dataset.level = data.level;
        root.querySelector('#nowcastState').textContent = complete ? level.label : 'Datos parciales';
        root.querySelector('#nowcastHint').textContent = complete ? level.hint : `Fuente no disponible: ${data.errors?.join(', ') || 'lectura válida pendiente'}`;
        root.querySelector('#nowcastStateDot').style.background = level.color;
        root.querySelector('#nowcastImpact').textContent = data.arrivalMinutes == null ? 'Impacto estimado: —' : `Impacto estimado en ~${data.arrivalMinutes} min`;
        root.querySelector('#nowcastLocation').textContent = location.name;
        root.querySelector('#nowcastBz').textContent = data.magnetic?.bz == null ? '—' : `${data.magnetic.bz.toFixed(1)} nT`;
        root.querySelector('#nowcastBt').textContent = data.magnetic?.bt == null ? '—' : `${data.magnetic.bt.toFixed(1)} nT`;
        root.querySelector('#nowcastSpeed').textContent = data.wind ? `${Math.round(data.wind.speed)} km/s` : '—';
        root.querySelector('#nowcastDensity').textContent = data.wind?.density == null ? '—' : `${data.wind.density.toFixed(1)} p/cm³`;
        root.querySelector('#nowcastPressure').textContent = data.dynamicPressure == null ? '—' : `${data.dynamicPressure.toFixed(2)} nPa`;
        root.querySelector('#nowcastBzState').textContent = data.bzState;
        root.querySelector('#nowcastProbability').textContent = data.probability == null ? '—' : `${Math.round(data.probability)}%`;
        root.querySelector('#nowcastTrend').textContent = data.averageBz == null ? '—' : `${data.averageBz.toFixed(1)} nT · ${data.negativeMinutes} min < 0`;
        const forecastLabel = root.querySelector('#nowcastForecastLabel');
        forecastLabel.textContent = data.predictions.length
            ? `Propagación NOAA · +${Math.round((data.predictions.at(-1).time.getTime() - data.now) / 60_000)} min`
            : 'Predicción NOAA no disponible';
        forecastLabel.classList.toggle('is-unavailable', !data.predictions.length);
        document.getElementById('nowcastChart').setAttribute('aria-label', data.predictions.length
            ? 'Bz observado en línea verde y Bz propagado por NOAA en línea discontinua ámbar; línea horizontal en cero nanoteslas.'
            : 'Gráfica de Bz observado durante los últimos 60 minutos; sin propagación NOAA disponible.');
        const formatSampleTime = sample => sample
            ? new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(sample)
            : 'sin lectura';
        root.querySelector('#nowcastUpdated').textContent = data.updatedAt
            ? `Última lectura local · Bz ${formatSampleTime(data.magnetic?.time)} · plasma ${formatSampleTime(data.wind?.time)}`
            : 'Esperando una lectura válida';
        drawChart(data.history, data.predictions, data.now);
    }

    async function refresh() {
        if (busy) { refreshPending = true; return; }
        busy = true;
        root.setAttribute('aria-busy', 'true');
        const location = getLocation();
        try {
            const data = await fetchNowcast(location.lat, location.lon);
            const currentLocation = getLocation();
            if (currentLocation.lat === location.lat && currentLocation.lon === location.lon) paint(data, location);
        } catch (error) {
            console.warn('NOAA Nowcast:', error);
            root.querySelector('#nowcastHint').textContent = 'No se pudieron consultar los datos NOAA.';
        } finally {
            root.removeAttribute('aria-busy');
            busy = false;
            if (refreshPending) {
                refreshPending = false;
                void refresh();
            }
        }
    }

    document.getElementById('nowcastRefresh').addEventListener('click', refresh);
    const resizeObserver = new ResizeObserver(() => {
        if (latest) drawChart(latest.history, latest.predictions, latest.now);
    });
    resizeObserver.observe(document.getElementById('nowcastChart'));
    timer = window.setInterval(refresh, 3 * 60_000);
    void refresh();
    return { refresh, stop: () => { window.clearInterval(timer); resizeObserver.disconnect(); } };
}
