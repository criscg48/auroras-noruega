const AURORA_LIVE_WEBCAMS = [
    {
        id: 'tromso-sky',
        name: 'Tromsø · cielo ártico',
        channel: 'Arctic Campers',
        videoId: 'jnOzc1or-oE',
        coordinates: [69.6492, 18.9553],
        liveUrl: 'https://www.youtube.com/@arcticcampers/live',
        description: 'Emisión 24/7 del cielo ártico en Tromsø.'
    },
    {
        id: 'tromso-vervet',
        name: 'Tromsø · Vervet',
        channel: 'Vervet Tromsø',
        videoId: '3y7_fkAzzps',
        coordinates: [69.652755, 18.968209],
        liveUrl: 'https://www.youtube.com/watch?v=3y7_fkAzzps',
        description: 'Vista urbana hacia el sur; sirve para comprobar el cielo sobre Tromsø.'
    },
    {
        id: 'tromso-alpinpark',
        name: 'Tromsø · Alpinpark',
        channel: 'Norway Live · Canal 3',
        videoId: '1ftSSTI9JFA',
        coordinates: [69.670448, 19.076007],
        liveUrl: 'https://www.youtube.com/watch?v=1ftSSTI9JFA',
        description: 'Cámara elevada del área de esquí, cerca de Tromsø.'
    },
    {
        id: 'tromso-harbor',
        name: 'Tromsø · puerto y centro',
        channel: 'Tromsø Havn KF',
        videoId: 'zEFbX2Yo0ks',
        coordinates: [69.6503, 18.96],
        liveUrl: 'https://www.youtube.com/watch?v=zEFbX2Yo0ks',
        description: 'Vista en directo del centro y el puerto de Tromsø.'
    },
    {
        id: 'harstad-grytoya',
        name: 'Harstadåsen · Bergseng y Grytøya',
        channel: 'WebcamTaxi',
        videoId: '_0DRX26dPR8',
        coordinates: [68.801054, 16.518867],
        liveUrl: 'https://www.webcamtaxi.com/en/norway/troms/bergseng-grytoya-live.html',
        description: 'Panorámica costera de Stornes, Bergseng y Grytøya desde Harstadåsen.',
        source: 'WebcamTaxi'
    },
    {
        id: 'harstad-samaasen',
        name: 'Harstad · vista desde Samaåsen',
        channel: 'WebcamTaxi',
        videoId: 'xlepdTYU6G4',
        coordinates: [68.806007, 16.520594],
        liveUrl: 'https://www.webcamtaxi.com/en/norway/troms/harstad-cam.html',
        description: 'Vista panorámica de Harstad, Vågsfjorden y las montañas desde Samaåsen.',
        source: 'WebcamTaxi'
    },
    {
        id: 'lofoten',
        name: 'Lofoten · Snowboard og Alpinsenter',
        channel: 'Norway Live · Canal 2',
        videoId: 'UJmcvisHsfQ',
        coordinates: [68.246529, 14.511197],
        liveUrl: 'https://www.youtube.com/watch?v=UJmcvisHsfQ',
        description: 'Emisión en directo desde Lofoten Snowboard og Alpinsenter.'
    },
    {
        id: 'narvik',
        name: 'Narvik · cerca de Lofoten',
        channel: 'Norway Live · Canal 2',
        videoId: 'XnIafbSvsA0',
        coordinates: [68.4283, 17.4562],
        liveUrl: 'https://www.youtube.com/watch?v=XnIafbSvsA0',
        description: 'Cámara elevada en Narvik, al este de Lofoten.'
    },
];

const SKYLINE_WEBCAMS = [
    {
        id: 'tromso-skyline',
        name: 'Tromsø · SkylineWebcams',
        description: 'Vista panorámica de Tromsø en Noruega.',
        coordinates: [69.6492, 18.9553],
        url: 'https://www.skylinewebcams.com/es/webcam/norge/northern-norway/tromso/tromso.html'
    },
    {
        id: 'lofoten-reinefjord',
        name: 'Reinefjord · Lofoten',
        description: 'Vista del Reinefjord desde Eliassen Rorbuer, en Hamnøy.',
        coordinates: [67.947528, 13.131517],
        url: 'https://www.skylinewebcams.com/en/webcam/norge/nordland/lofoten/reine.html'
    },
    {
        id: 'lofoten-hamnoy',
        name: 'Hamnøy · Lofoten',
        description: 'Panorámica de Hamnøy y el Reinefjord desde Eliassen Rorbuer.',
        coordinates: [67.947528, 13.131517],
        url: 'https://www.skylinewebcams.com/en/webcam/norge/nordland/lofoten/hamnoy.html'
    },
    {
        id: 'lofoten-sorvagen',
        name: 'Sørvågen · Lofoten',
        description: 'Vista del pueblo y los paisajes de Sørvågen.',
        coordinates: [67.889634, 13.016371],
        url: 'https://www.skylinewebcams.com/en/webcam/norge/nordland/lofoten/sorvagen.html'
    }
];

const LOFOTEN_ROAD_WEBCAMS = [
    {
        title: 'Svolvær / Austnesfjorden (E10)',
        road: 'E10 · Entrada Este Lofoten',
        coordinates: [68.268, 14.654],
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=68.268&lng=14.654&zoom=11',
        skyHint: 'Visibilidad del corredor este hacia Raftsundet.'
    },
    {
        title: 'Puente de Gimsøystraumen (E10)',
        road: 'E10 · Horizonte Norte Lofoten',
        coordinates: [68.263, 14.256],
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=68.263&lng=14.256&zoom=11',
        skyHint: 'Uno de los mejores puntos para ver estrellas en el horizonte norte.'
    },
    {
        title: 'Nappstraumen / Leknes (E10)',
        road: 'E10 · Centro de Lofoten',
        coordinates: [68.133, 13.532],
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=68.133&lng=13.532&zoom=11',
        skyHint: 'Estado de la calzada y nubes bajas en Vestvågøy.'
    },
    {
        title: 'Reine / Å i Lofoten (E10)',
        road: 'E10 · Extremo Oeste Moskenes',
        coordinates: [67.932, 13.089],
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=67.932&lng=13.089&zoom=11',
        skyHint: 'Controla si las nubes quedan atrapadas en los picos de Reinebringen.'
    }
];

function updateAuroraWebcamSelection(selectedId) {
    document.querySelectorAll('#auroraWebcamList [data-webcam-id]').forEach(button => {
        const selected = button.dataset.webcamId === selectedId;
        button.setAttribute('aria-pressed', String(selected));
        button.className = `text-left rounded-xl border p-3 transition ${
            selected
                ? 'bg-cyan-500/15 border-cyan-300/50'
                : 'bg-white/5 border-white/10 hover:border-cyan-300/40'
        }`;
    });
    document.querySelectorAll('#webcamsMap [data-webcam-marker-id]').forEach(marker => {
        marker.classList.toggle('is-selected', marker.dataset.webcamMarkerId === selectedId);
    });
}

function selectAuroraWebcam(id, scrollToPlayer = false) {
    const webcam = AURORA_LIVE_WEBCAMS.find(item => item.id === id);
    if (!webcam) throw new Error(`Unknown aurora webcam: ${id}`);

    document.getElementById('auroraWebcamTitle').textContent = `${webcam.name} · ${webcam.channel}`;
    document.getElementById('auroraWebcamDescription').textContent = webcam.description;
    const openLink = document.getElementById('auroraWebcamOpenLink');
    openLink.href = webcam.liveUrl;
    openLink.textContent = webcam.source === 'WebcamTaxi' ? 'Abrir en WebcamTaxi' : 'Abrir en YouTube';

    const iframe = document.getElementById('auroraWebcamFrame');
    iframe.title = `Webcam en directo de ${webcam.name}`;
    const embedParams = new URLSearchParams({
        autoplay: '1',
        mute: '1',
        playsinline: '1'
    });
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
        embedParams.set('origin', window.location.origin);
        embedParams.set('widget_referrer', window.location.href);
    }
    iframe.src = `https://www.youtube.com/embed/${webcam.videoId}?${embedParams}`;
    document.getElementById('auroraWebcamYoutubeFallback').href =
        `https://www.youtube.com/watch?v=${webcam.videoId}`;
    document.getElementById('auroraWebcamStatus').textContent =
        `Webcam seleccionada: ${webcam.name}, emisión de ${webcam.channel}.`;
    updateAuroraWebcamSelection(webcam.id);
    if (scrollToPlayer && window.matchMedia('(max-width: 1023px)').matches) {
        document.getElementById('auroraWebcamPlayer').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function createWebcamMapMarkerIcon(type, webcamId = '', selected = false) {
    const markerClass = {
        road: 'aurora-webcam-map-marker--road',
        skyline: 'aurora-webcam-map-marker--skyline',
        live: 'aurora-webcam-map-marker--live'
    }[type];
    const selectedClass = selected ? ' is-selected' : '';
    const markerData = webcamId ? ` data-webcam-marker-id="${webcamId}"` : '';
    return L.divIcon({
        className: 'aurora-webcam-map-marker-wrap',
        html: `<span class="aurora-webcam-map-marker ${markerClass}${selectedClass}"${markerData} aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="13" height="10" rx="2"></rect><path d="m16 10 5-3v10l-5-3"></path></svg></span>`,
        iconSize: [30, 30],
        iconAnchor: [15, 30],
        popupAnchor: [0, -28]
    });
}

function renderWebcamsMap() {
    const mapElement = document.getElementById('webcamsMap');
    const status = document.getElementById('webcamsMapStatus');
    if (typeof L === 'undefined' || typeof L.markerClusterGroup !== 'function') {
        status.textContent = 'No se pudo cargar el mapa. Comprueba tu conexión e inténtalo de nuevo.';
        return;
    }

    const map = L.map(mapElement, { scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);

    const markerGroup = L.markerClusterGroup({
        showCoverageOnHover: false,
        spiderfyOnMaxZoom: true,
        maxClusterRadius: 40,
        iconCreateFunction: cluster => L.divIcon({
            className: 'webcam-map-cluster-wrap',
            html: `<span class="webcam-map-cluster">${cluster.getChildCount()}</span>`,
            iconSize: [36, 36]
        })
    });
    const bounds = [];
    AURORA_LIVE_WEBCAMS.forEach(webcam => {
        const marker = L.marker(webcam.coordinates, {
            title: webcam.name,
            alt: `Abrir directo: ${webcam.name}`,
            icon: createWebcamMapMarkerIcon('live', webcam.id, webcam.id === AURORA_LIVE_WEBCAMS[0].id),
            keyboard: true
        });
        marker.bindTooltip(webcam.name);
        marker.on('click', () => {
            selectAuroraWebcam(webcam.id, true);
            status.textContent = `Reproduciendo: ${webcam.name}${webcam.locationNote ? ` · ${webcam.locationNote}` : ''}.`;
        });
        if (webcam.locationNote) {
            marker.bindPopup(`<div class="aurora-webcam-map-popup">${webcam.name}<br><small>${webcam.locationNote}</small></div>`);
        }
        markerGroup.addLayer(marker);
        bounds.push(webcam.coordinates);
    });

    SKYLINE_WEBCAMS.forEach(camera => {
        const marker = L.marker(camera.coordinates, {
            title: camera.name,
            alt: `Abrir directo en SkylineWebcams: ${camera.name}`,
            icon: createWebcamMapMarkerIcon('skyline'),
            keyboard: true
        });
        marker.bindTooltip(camera.name);
        marker.on('click', () => {
            window.open(camera.url, '_blank', 'noopener,noreferrer');
            status.textContent = `Abriendo ${camera.name} en SkylineWebcams.`;
        });
        markerGroup.addLayer(marker);
        bounds.push(camera.coordinates);
    });

    LOFOTEN_ROAD_WEBCAMS.forEach(camera => {
        const marker = L.marker(camera.coordinates, {
            title: camera.title,
            alt: `Abrir cámaras oficiales: ${camera.title}`,
            icon: createWebcamMapMarkerIcon('road'),
            keyboard: true
        });
        marker.bindTooltip(camera.title);
        marker.bindPopup(`<div class="aurora-webcam-map-popup">${camera.title}<br><a href="${camera.url}" target="_blank" rel="noopener noreferrer">Abrir cámaras oficiales ↗</a></div>`);
        markerGroup.addLayer(marker);
        bounds.push(camera.coordinates);
    });

    map.addLayer(markerGroup);
    map.fitBounds(bounds, { padding: [28, 28], maxZoom: 7 });
    window.addEventListener('resize', () => map.invalidateSize());
}

function renderAuroraWebcamList() {
    const list = document.getElementById('auroraWebcamList');
    AURORA_LIVE_WEBCAMS.forEach(webcam => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.webcamId = webcam.id;
        button.setAttribute('aria-pressed', 'false');
        button.className = 'text-left rounded-xl border p-3 transition bg-white/5 border-white/10 hover:border-cyan-300/40';
        button.innerHTML = `
            <span class="block text-sm font-semibold text-slate-100">${webcam.name}</span>
            <span class="block text-[10px] text-slate-400 mt-1">${webcam.channel}</span>
        `;
        button.addEventListener('click', () => selectAuroraWebcam(webcam.id));
        list.appendChild(button);
    });
    selectAuroraWebcam(AURORA_LIVE_WEBCAMS[0].id);
}

function renderLofotenRoadWebcams() {
    const grid = document.getElementById('webcamsHubGrid');
    grid.innerHTML = LOFOTEN_ROAD_WEBCAMS.map(camera => `
        <article class="rounded-2xl p-4 bg-slate-900/70 border border-white/10 flex flex-col justify-between gap-3">
            <div>
                <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/25">Cámara oficial · Vegvesen</span>
                <h3 class="text-sm font-bold text-white mt-2">${camera.title}</h3>
                <p class="text-[11px] text-slate-400">${camera.road}</p>
                <p class="text-xs text-slate-300 mt-2">${camera.skyHint}</p>
            </div>
            <a href="${camera.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-white/10 text-xs font-semibold transition">
                <i data-lucide="camera" class="w-3.5 h-3.5"></i>
                <span>Ver cámaras cercanas</span>
            </a>
        </article>
    `).join('');
}

function renderSkylineWebcams() {
    const grid = document.getElementById('skylineWebcamList');
    grid.innerHTML = SKYLINE_WEBCAMS.map(camera => `
        <article class="rounded-2xl p-4 bg-slate-900/70 border border-white/10 flex flex-col justify-between gap-3">
            <div>
                <span class="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-violet-500/15 text-violet-300 border border-violet-500/25">Directo · SkylineWebcams</span>
                <h3 class="text-sm font-bold text-white mt-2">${camera.name}</h3>
                <p class="text-xs text-slate-300 mt-2">${camera.description}</p>
            </div>
            <a href="${camera.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-violet-300 border border-white/10 text-xs font-semibold transition">
                <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                <span>Ver directo</span>
            </a>
        </article>
    `).join('');
}

window.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    renderWebcamsMap();
    renderAuroraWebcamList();
    renderSkylineWebcams();
    renderLofotenRoadWebcams();
    lucide.createIcons();
});
