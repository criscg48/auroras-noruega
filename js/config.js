// Destinos y ubicaciones configurados para la región ártica noruega.
export const ARCTIC_SPOTS = [
    { id: 'tromso', name: 'Tromsø', region: 'Troms', lat: 69.6492, lon: 18.9553, tip: 'Capital del Ártico. Si hay nubes en la costa, prueba hacia Skibotn (interior).' },
    { id: 'harstad', name: 'Harstad', region: 'Troms · Harstad', lat: 68.7983, lon: 16.5410, tip: 'Ciudad costera entre Tromsø y Lofoten; comprueba el cielo hacia Grytøya y Vågsfjorden.' },
    { id: 'svolvaer', name: 'Svolvær', region: 'Lofoten Este', lat: 68.2342, lon: 14.5683, tip: 'Buen acceso hacia Austnesfjorden o hacia el norte en Gimsøya.' },
    { id: 'henningsvaer', name: 'Henningsvær', region: 'Lofoten Centro', lat: 68.1525, lon: 14.2055, tip: 'Horizonte sur y oeste muy despejado sobre el Vestfjorden.' },
    { id: 'leknes', name: 'Leknes / Uttakleiv', region: 'Lofoten Centro-Oeste', lat: 68.1475, lon: 13.6115, tip: 'Playas de Uttakleiv y Haukland orientadas al norte magnético.' },
    { id: 'reine', name: 'Reine / Hamnøy', region: 'Lofoten Oeste', lat: 67.9324, lon: 13.0897, tip: 'Icónicos picos de granito; microclima muy cambiante por el relieve.' }
];

export const DARK_SKY_SPOTS = [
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
        driveFactor: 1.25,
        camperSuitability: 'ideal',
        overnightNote: 'Buena parada para observar. Pernocta solo en zonas habilitadas; deja libres los apartaderos y el espacio de quitanieves.',
        windExposure: 'baja'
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
        driveFactor: 1.3,
        camperSuitability: 'precaucion',
        overnightNote: 'El acceso y el aparcamiento pueden quedar justos con mucha afluencia. Parada de observación; no asumir pernocta y no bloquear maniobras ni limpieza de nieve.',
        windExposure: 'media'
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
        driveFactor: 1.32,
        camperSuitability: 'precaucion',
        overnightNote: 'Costa abierta y espacios limitados: usa únicamente aparcamientos señalizados. Para dormir, confirma que el camping o área habilitada esté abierto.',
        windExposure: 'alta'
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
        driveFactor: 1.28,
        camperSuitability: 'precaucion',
        overnightNote: 'Parada breve en un apartadero amplio y permitido. No pernoctar en apartaderos de trabajo ni ocupar espacio de giro de quitanieves.',
        windExposure: 'media'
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
        driveFactor: 1.3,
        camperSuitability: 'precaucion',
        overnightNote: 'Expuesto al viento y con plazas limitadas: úsalo como parada de observación. Para pernoctar, consulta Hov Camping y su apertura invernal.',
        windExposure: 'alta'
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
        driveFactor: 1.35,
        camperSuitability: 'precaucion',
        overnightNote: 'Acceso estrecho y aparcamiento que puede llenarse o reducirse con nieve. Parada solo en plazas autorizadas; no bloquear la vía ni los trabajos de limpieza.',
        windExposure: 'alta'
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
        driveFactor: 1.3,
        camperSuitability: 'ideal',
        overnightNote: 'Más cómodo para una parada que Hamnøy, pero comprueba señales y límites locales. Para pernocta, consulta un camping habilitado en el área de Ramberg y su apertura.',
        windExposure: 'alta'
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
        parking: 'Parada muy limitada junto al puente; no entrar si no hay espacio claro para maniobrar.',
        driveFactor: 1.35,
        camperSuitability: 'estrecho',
        overnightNote: 'No recomendado para maniobrar ni pernoctar con camper. Para estacionamiento más amplio, busca áreas habilitadas en Ramberg o Fredvang y respeta su señalización.',
        windExposure: 'alta'
    },
    {
        id: 'tjeldsundbrua',
        name: 'Tjeldsundbrua · área de descanso E10',
        zone: 'harstad',
        regionLabel: 'Corredor Evenes–Lofoten',
        lat: 68.6263,
        lon: 16.5926,
        bortle: 3,
        microclimate: 'Parada intermedia entre Evenes y Lofoten',
        parking: 'Área de descanso oficial junto a la E10, con plazas amplias; valida restricciones locales al llegar.',
        driveFactor: 1.2,
        camperSuitability: 'precaucion',
        overnightNote: 'Adecuada para pausa y observación si hay plazas libres. No asumir pernocta; seguir señales y mantener libres las plazas de vehículos pesados y quitanieves.',
        windExposure: 'alta'
    },
    {
        id: 'austnesfjorden',
        name: 'Austnesfjorden · área panorámica',
        zone: 'lofoten',
        regionLabel: 'Lofoten Este · Sildpollneset',
        lat: 68.31497,
        lon: 14.71419,
        bortle: 2,
        microclimate: 'Promontorio con horizonte abierto al fiordo',
        parking: 'Área oficial de la ruta turística con aseos abiertos todo el año y punto de vaciado separado para campers.',
        driveFactor: 1.15,
        camperSuitability: 'precaucion',
        overnightNote: 'Buena parada de descanso y observación, pero no asumir que se permite pernoctar. Comprueba señalización y deja libre el área de servicio.',
        windExposure: 'alta'
    }
];

export const CACHE_TTL = Object.freeze({ noaaKp: 5 * 60_000, noaaRtsw: 60_000, metNorway: 10 * 60_000, openMeteo: 10 * 60_000, vegvesen: 2 * 60_000, osrm: 30 * 60_000 });
export const API_TIMEOUT_MS = 15_000;
export const WEATHER_THRESHOLDS = Object.freeze({
    l1FutureToleranceMinutes: 5, l1FullWeightMinutes: 30, l1StaleMinutes: 45,
    l1TimestampSkewMinutes: 15, nowcastPastMinutes: 15, nowcastAheadMinutes: 60,
    bzMin: -100, bzMax: 100, windMin: 100, windMax: 2000, densityMax: 200,
    kpMin: 0, kpMax: 9, cloudFullBlockPercent: 100
});
export const ROAD_THRESHOLDS = Object.freeze({ routeSnapKm: 12, corridorMatchKm: 2.5, confirmedClosureKm: 1.5, endpointNoticeKm: 8 });
export const DARK_SPOT_THRESHOLDS = Object.freeze({
    winterAverageSpeedKmh: 50, forecastHours: 24, immediateDepartureHours: 4,
    darknessFactorMin: 0.35, minimumImprovementPoints: 10, timePenaltyPerMinute: 0.25,
    maxRecommendedDriveMinutes: 75, highWindMs: 10
});
export const MAX_STALE_CACHE_MS = ttl => Math.max(ttl * 8, 15 * 60_000);
