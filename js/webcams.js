const AURORA_LIVE_WEBCAMS = [
    {
        id: 'tromso-sky',
        name: 'Tromsø · cielo ártico',
        channel: 'Arctic Campers',
        videoId: 'jnOzc1or-oE',
        liveUrl: 'https://www.youtube.com/@arcticcampers/live',
        description: 'Emisión 24/7 del cielo ártico en Tromsø.'
    },
    {
        id: 'tromso-vervet',
        name: 'Tromsø · Vervet',
        channel: 'Vervet Tromsø',
        videoId: '3y7_fkAzzps',
        liveUrl: 'https://www.youtube.com/watch?v=3y7_fkAzzps',
        description: 'Vista urbana hacia el sur; sirve para comprobar el cielo sobre Tromsø.'
    },
    {
        id: 'tromso-alpinpark',
        name: 'Tromsø · Alpinpark',
        channel: 'Norway Live · Canal 3',
        videoId: '1ftSSTI9JFA',
        liveUrl: 'https://www.youtube.com/watch?v=1ftSSTI9JFA',
        description: 'Cámara elevada del área de esquí, cerca de Tromsø.'
    },
    {
        id: 'tromso-harbor',
        name: 'Tromsø · puerto y centro',
        channel: 'Tromsø Havn KF',
        videoId: 'zEFbX2Yo0ks',
        liveUrl: 'https://www.youtube.com/watch?v=zEFbX2Yo0ks',
        description: 'Vista en directo del centro y el puerto de Tromsø.'
    },
    {
        id: 'harstad-grytoya',
        name: 'Harstadåsen · Bergseng y Grytøya',
        channel: 'WebcamTaxi',
        videoId: '_0DRX26dPR8',
        liveUrl: 'https://www.webcamtaxi.com/en/norway/troms/bergseng-grytoya-live.html',
        description: 'Panorámica costera de Stornes, Bergseng y Grytøya desde Harstadåsen.',
        source: 'WebcamTaxi'
    },
    {
        id: 'harstad-samaasen',
        name: 'Harstad · vista desde Samaåsen',
        channel: 'WebcamTaxi',
        videoId: 'xlepdTYU6G4',
        liveUrl: 'https://www.webcamtaxi.com/en/norway/troms/harstad-cam.html',
        description: 'Vista panorámica de Harstad, Vågsfjorden y las montañas desde Samaåsen.',
        source: 'WebcamTaxi'
    },
    {
        id: 'lofoten',
        name: 'Lofoten',
        channel: 'Norway Live · Canal 2',
        videoId: 'UJmcvisHsfQ',
        liveUrl: 'https://www.youtube.com/watch?v=UJmcvisHsfQ',
        description: 'Emisión en directo desde las islas Lofoten.'
    },
    {
        id: 'narvik',
        name: 'Narvik · cerca de Lofoten',
        channel: 'Norway Live · Canal 2',
        videoId: 'XnIafbSvsA0',
        liveUrl: 'https://www.youtube.com/watch?v=XnIafbSvsA0',
        description: 'Cámara elevada en Narvik, al este de Lofoten.'
    },
];

const LOFOTEN_ROAD_WEBCAMS = [
    {
        title: 'Svolvær / Austnesfjorden (E10)',
        road: 'E10 · Entrada Este Lofoten',
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=68.268&lng=14.654&zoom=11',
        skyHint: 'Visibilidad del corredor este hacia Raftsundet.'
    },
    {
        title: 'Puente de Gimsøystraumen (E10)',
        road: 'E10 · Horizonte Norte Lofoten',
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=68.263&lng=14.256&zoom=11',
        skyHint: 'Uno de los mejores puntos para ver estrellas en el horizonte norte.'
    },
    {
        title: 'Nappstraumen / Leknes (E10)',
        road: 'E10 · Centro de Lofoten',
        url: 'https://www.vegvesen.no/trafikk/hvaskjer?layers=ctv_hlk&lat=68.133&lng=13.532&zoom=11',
        skyHint: 'Estado de la calzada y nubes bajas en Vestvågøy.'
    },
    {
        title: 'Reine / Å i Lofoten (E10)',
        road: 'E10 · Extremo Oeste Moskenes',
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
}

function selectAuroraWebcam(id) {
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

window.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    renderAuroraWebcamList();
    renderLofotenRoadWebcams();
    lucide.createIcons();
});
