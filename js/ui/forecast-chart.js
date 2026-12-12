export function createForecastChartRenderer({ state, getActiveSpot, formatHour, formatDayShort, calculateAuroraViewingScore }) {
function renderForecastSvgChart(primaryList, ecmwfList, startIndex) {
    const svg = document.getElementById('forecastSvgChart');
    const renderKey = [state.forecastUpdatedAt?.getTime(), state.dataRevision, state.selectedSpotId, state.weatherProvider, startIndex, state.spaceWeather.bz, state.spaceWeather.currentKp, state.spaceWeather.windSpeed, state.spaceWeather.density, state.spaceWeather.magTime?.getTime(), state.spaceWeather.windTime?.getTime()].join(':');
    if (renderForecastSvgChart.lastKey === renderKey) return;
    renderForecastSvgChart.lastKey = renderKey;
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
    const nightBands = [];
    const chartData = [];
    let bandStart = null;
    slice.forEach((item, index) => {
        const isNight = (item.solar?.darknessFactor ?? (item.solar?.isDarkEnough ? 0.6 : 0)) >= 0.35;
        if (isNight && bandStart === null) bandStart = index;
        if ((!isNight || index === slice.length - 1) && bandStart !== null) {
            const bandEnd = isNight && index === slice.length - 1 ? index : index - 1;
            const x1 = Math.max(plot.left, toX(bandStart) - (bandStart ? (toX(1)-toX(0))/2 : 0));
            const x2 = Math.min(w - plot.right, toX(bandEnd) + (bandEnd < slice.length - 1 ? (toX(1)-toX(0))/2 : 0));
            nightBands.push(`<rect x="${x1.toFixed(1)}" y="${plot.top}" width="${Math.max(0,x2-x1).toFixed(1)}" height="${plotHeight}" fill="rgba(106,145,116,.11)" />`);
            bandStart = null;
        }
    });

    slice.forEach((item, idx) => {
        const x = toX(idx);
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
        ${nightBands.join('')}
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

    return renderForecastSvgChart;
}
