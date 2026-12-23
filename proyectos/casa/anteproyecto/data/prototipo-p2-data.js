/**
 * Prototipo Propuesto — 2.ª Planta (estructura metálica liviana, 4 dormitorios + 2 baños + balcón).
 * Huella de voladizo Oeste: x = 0.81 → 8.03 (7.22 m), y = 0.50 → 11.50 (11.00 m), con chaflán NO.
 * Escalera en L alineada exactamente con 1.ª y 3.ª planta (x = 5.12→7.94, y = 6.26→9.35).
 */
window.CasaPlan = window.CasaPlan || {};
window.CasaPlan.PROTOTIPO_P2_DATA = {
  id: "p2",
  shortLabel: "2.ª Planta",
  badge: "Prototipo · P2",
  subtitle: "4 dormitorios · 2 baños (principal en suite) · Balcón NO · Escalera en L con estar interior",

  meta: {
    titulo: "Prototipo Propuesto — 2.ª Planta",
    codigoPredial: "048-5153-010-0-0-0-1",
    areaCatastralM2: 100.87,
    areaConstruidaM2: 78.6,
    alturaLibreM: 2.60,
    espesorMuroM: 0.09,
    sistemaEstructural: "Estructura metálica liviana sobre 1.ª planta",
  },

  lot: {
    widthM: 8.50,
    actualWidthM: 8.03,
    heightM: 12.00,
    nwCurveRadiusM: 1.50,
    points: [
      { x: 1.50, y: 0.00 },
      { x: 8.03, y: 0.00 },
      { x: 8.03, y: 12.00 },
      { x: 0.00, y: 12.00 },
      { x: 0.00, y: 1.50 },
    ],
    labels: [
      { text: "NORTE — Calle Vehicular (9.12 m catastro)", x: 4.25, y: -0.95, anchor: "middle", rotate: 0, kind: "street" },
      { text: "ESTE — Solar #11 · Sin vecino (12.00 m)", x: 9.65, y: 6.00, anchor: "middle", rotate: 90, kind: "neighbor" },
      { text: "SUR — Solar #9 (8.50 m catastro)", x: 4.25, y: 12.92, anchor: "middle", rotate: 0, kind: "neighbor" },
      { text: "OESTE — Calle Vehicular · Acera (10.50 m)", x: -0.92, y: 6.75, anchor: "middle", rotate: -90, kind: "street" },
    ],
    chamferLabel: { text: "Límite solar NO", x: 0.44, y: 0.44 },
    patioLabels: [
      { text: "Retiro aéreo O (0.81 m)", sub: "Proyección sobre patio/cochera", x: 0.40, y: 6.20, rotate: -90 },
    ],
  },

  // Huella de 2.ª planta (voladizo hacia Oeste y Norte/Sur respecto a P1)
  houseFootprint: [
    { x: 1.65, y: 0.50 },
    { x: 8.03, y: 0.50 },
    { x: 8.03, y: 11.50 },
    { x: 0.81, y: 11.50 },
    { x: 0.81, y: 1.35 },
  ],

  // Silueta de 1.ª planta para referencia visual conmutable
  refFootprintP1: [
    { x: 2.84, y: 1.00 },
    { x: 5.12, y: 1.00 },
    { x: 5.12, y: 1.53 },
    { x: 8.03, y: 1.53 },
    { x: 8.03, y: 10.55 },
    { x: 2.36, y: 10.55 },
    { x: 2.36, y: 7.65 },
    { x: 2.01, y: 7.65 },
    { x: 2.01, y: 5.85 },
    { x: 2.84, y: 5.85 },
  ],

  officialCadastre: {
    id: "cadastre-official",
    name: "Registro oficial (Catastro / Plano No. 67)",
    badge: "Catastro · 100.87 m²",
    dimensions: "8.50 × 12.00 m · Brecha Este +0.47 m (~5.6 m²)",
    areaM2: "100.87",
    note: "Matrícula 484833 · Plano Urbanístico No. 67 (08-jul-2015). El voladizo de 2.ª planta queda dentro de la proyección del solar actual (8.03 × 12.00 m).",
    points: [
      { x: 1.50, y: 0.00 },
      { x: 8.50, y: 0.00 },
      { x: 8.50, y: 12.00 },
      { x: 0.00, y: 12.00 },
      { x: 0.00, y: 1.50 },
    ],
    eastGap: {
      x: 8.03, y: 0.00, w: 0.47, h: 12.00,
      label: "+0.47 m · Brecha Este (~5.6 m²)",
    },
    edgeLabels: [
      { text: "7.00 m", x: 5.00, y: 0.22, rotate: 0 },
      { text: "10.50 m", x: 0.28, y: 6.75, rotate: -90 },
      { text: "8.50 m", x: 4.25, y: 11.82, rotate: 0 },
    ],
    badgePos: { x: 1.05, y: 1.85 },
  },

  rooms: [
    {
      id: "p2-balcon",
      name: "Balcón NO",
      x: 0.81, y: 0.50, w: 4.22, h: 1.50,
      points: [
        { x: 1.65, y: 0.50 },
        { x: 5.03, y: 0.50 },
        { x: 5.03, y: 2.00 },
        { x: 0.81, y: 2.00 },
        { x: 0.81, y: 1.35 },
      ],
      fill: "#eaf2e0",
      exterior: true,
      areaOverride: 5.97,
      labelPos: { x: 3.15, y: 1.15 },
      areaLabel: "con baranda",
      note: "Balcón exterior con chaflán NO sobre la cochera. Acceso desde el hall central; espacio para sillón lounge.",
    },
    {
      id: "p2-dorm-principal",
      name: "Dorm. Principal",
      x: 5.12, y: 0.59, w: 2.82, h: 3.61,
      fill: "#dbeafe",
      labelPos: { x: 6.48, y: 3.10 },
      note: "Dormitorio principal en suite (esquina NE). Clóset en pared Oeste, cama matrimonial bajo ventana Norte y acceso directo al baño privado.",
    },
    {
      id: "p2-bano-principal",
      name: "Baño Principal",
      x: 5.12, y: 4.29, w: 2.82, h: 1.88,
      fill: "#e0f2fe",
      labelPos: { x: 6.52, y: 4.78 },
      note: "Baño en suite: tina/ducha al Oeste, inodoro centro y lavamanos al Este. Pendiente definir ducto de ventilación o extractor mecánico.",
    },
    {
      id: "p2-dorm-2",
      name: "Dormitorio 2",
      x: 0.90, y: 2.09, w: 2.79, h: 3.56,
      fill: "#f8fafc",
      labelPos: { x: 2.28, y: 4.48 },
      note: "Dormitorio secundario NO con ventana al balcón frontal, cama matrimonial y escritorio.",
    },
    {
      id: "p2-bano-compartido",
      name: "Baño Compartido",
      x: 0.90, y: 5.74, w: 1.95, h: 2.06,
      fill: "#e0f2fe",
      labelPos: { x: 1.88, y: 6.58 },
      note: "Baño compartido para dormitorios 2, 3 y 4. Lavamanos Norte, ducha SO e inodoro SE. Prever ventana alta al Oeste para ventilación natural.",
    },
    {
      id: "p2-hall",
      name: "Hall / Pasillo",
      x: 3.78, y: 2.09, w: 1.25, h: 9.32,
      fill: "#f1f5f9",
      labelPos: { x: 4.40, y: 5.50 },
      note: "Eje de circulación central de 1.25 m libres. Conecta balcón NO, todos los dormitorios, baño compartido, estar interior y escalera en L.",
    },
    {
      id: "p2-acceso-bano",
      name: "Acceso baño",
      x: 2.94, y: 5.74, w: 0.84, h: 2.06,
      fill: "#f1f5f9",
      compact: true,
      note: "Ensanche del hall para puerta de baño compartido y flujo hacia el dormitorio 3.",
    },
    {
      id: "p2-estar-esc",
      name: "Estar escalera",
      x: 5.12, y: 7.20, w: 1.74, h: 2.15,
      fill: "#fef9c3",
      labelPos: { x: 5.98, y: 7.62 },
      note: "Descanso/balcón interior junto a la baranda de subida de la escalera en L. Incluye sillón individual sin obstruir el paso.",
    },
    {
      id: "p2-dorm-3",
      name: "Dormitorio 3",
      x: 0.90, y: 7.89, w: 2.79, h: 3.52,
      fill: "#f8fafc",
      labelPos: { x: 2.28, y: 8.65 },
      note: "Dormitorio secundario SO con escritorio Norte, cama matrimonial Sur y ventana al Oeste.",
    },
    {
      id: "p2-dorm-4",
      name: "Dormitorio 4",
      x: 5.12, y: 9.44, w: 2.82, h: 1.97,
      fill: "#f8fafc",
      labelPos: { x: 6.45, y: 10.05 },
      note: "Dormitorio secundario SE con cama individual y acceso desde el extremo Sur del hall central.",
    },
  ],

  // Escalera en L alineada con P1 y P3
  stairs: {
    id: "p2-escalera",
    name: "Escalera en L (sube a 3.ª pl.)",
    mode: "up",
    x: 5.12, y: 6.26,
    note: "Mismo recorrido que en 1.ª planta: ingreso por el Oeste → Este (7 peldaños) → descanso NE → giro 90° al Sur (8 peldaños) subiendo pegada al muro Este hacia la terraza techada.",
    runs: [
      { x: 5.12, y: 6.26, w: 1.83, h: 0.94, steps: 7, dir: "east" },
      { x: 6.95, y: 7.20, w: 0.99, h: 2.15, steps: 8, dir: "south" },
    ],
    landing: { x: 6.95, y: 6.26, w: 0.99, h: 0.94 },
    arrowPoints: [
      [5.25, 6.73],
      [7.44, 6.73],
      [7.44, 9.20],
    ],
    railingLines: [
      { x1: 5.12, y1: 7.20, x2: 6.95, y2: 7.20 },
      { x1: 6.95, y1: 7.20, x2: 6.95, y2: 9.35 },
    ],
    label: { x: 6.02, y: 6.50, text: "SUBE →" },
  },

  walls: [
    // Perímetro exterior Este
    { x: 7.94, y: 0.50, w: 0.09, h: 11.00, kind: "new" },
    // Perímetro Norte (dorm. principal)
    { x: 5.03, y: 0.50, w: 3.00, h: 0.09, kind: "new" },
    // Perímetro Norte (dorm. 2 + hall hacia balcón)
    { x: 0.81, y: 2.00, w: 4.31, h: 0.09, kind: "new" },
    // Perímetro Oeste (dorm. 2, baño, dorm. 3)
    { x: 0.81, y: 2.00, w: 0.09, h: 9.50, kind: "new" },
    // Perímetro Sur completo
    { x: 0.81, y: 11.41, w: 7.22, h: 0.09, kind: "new" },

    // Eje central Este (separa hall de dorm. principal, baño principal y escalera)
    { x: 5.03, y: 0.50, w: 0.09, h: 5.76, kind: "new" },
    // Eje central Oeste (separa dorm. 2, baño y dorm. 3 del hall)
    { x: 3.69, y: 2.00, w: 0.09, h: 3.74, kind: "new" },
    { x: 3.69, y: 7.80, w: 0.09, h: 3.70, kind: "new" },

    // Divisiones franja Este
    { x: 5.03, y: 4.20, w: 3.00, h: 0.09, kind: "new" },
    { x: 5.03, y: 6.17, w: 3.00, h: 0.09, kind: "new" },
    { x: 5.03, y: 9.35, w: 3.00, h: 0.09, kind: "new" },

    // Divisiones franja Oeste
    { x: 0.81, y: 5.65, w: 2.97, h: 0.09, kind: "new" },
    { x: 2.85, y: 5.65, w: 0.09, h: 2.24, kind: "new" },
    { x: 0.81, y: 7.80, w: 2.97, h: 0.09, kind: "new" },

    // Muro Sur de hall hacia dorm. 4 (con puerta)
    { x: 5.03, y: 9.35, w: 0.09, h: 2.15, kind: "new" },

    // Baranda del balcón NO (tratada como muro bajo/delgado)
    { x: 0.81, y: 1.35, w: 0.06, h: 0.65, kind: "railing" },
    { x: 1.65, y: 0.50, w: 3.38, h: 0.06, kind: "railing" },
  ],

  openings: [
    // Chaflán baranda balcón NO
    { type: "railing-diag", x1: 0.81, y1: 1.35, x2: 1.65, y2: 0.50 },
    // Puerta hall → balcón NO
    { type: "door", x: 4.02, y: 2.04, width: 0.86, orient: "h", swing: "se" },
    // Puerta dorm. principal (desde hall)
    { type: "door", x: 5.07, y: 2.45, width: 0.82, orient: "v", swing: "sw" },
    // Ventana dorm. principal Norte
    { type: "window", x: 6.10, y: 0.50, width: 1.35, orient: "h" },
    // Puerta baño principal (desde dorm. principal)
    { type: "door", x: 6.90, y: 4.24, width: 0.72, orient: "h", swing: "se" },
    // Ventana dorm. 2 hacia balcón
    { type: "window", x: 1.65, y: 2.00, width: 1.35, orient: "h" },
    // Puerta dorm. 2
    { type: "door", x: 2.88, y: 5.69, width: 0.78, orient: "h", swing: "nw" },
    // Puerta baño compartido
    { type: "door", x: 2.89, y: 6.25, width: 0.72, orient: "v", swing: "sw" },
    // Ventana alta baño compartido Oeste
    { type: "window", x: 0.81, y: 6.30, width: 0.80, orient: "v" },
    // Puerta dorm. 3
    { type: "door", x: 2.88, y: 7.84, width: 0.78, orient: "h", swing: "se" },
    // Ventana dorm. 3 Oeste
    { type: "window", x: 0.81, y: 8.85, width: 1.25, orient: "v" },
    // Puerta dorm. 4 (desde hall Sur)
    { type: "door", x: 5.07, y: 9.68, width: 0.78, orient: "v", swing: "se" },
    // Ventana dorm. 4 Sur
    { type: "window", x: 6.00, y: 11.41, width: 1.20, orient: "h" },
  ],

  columns: [
    // Borde Oeste del voladizo (estructura metálica)
    { id: "p2-c1v", shortLabel: "M1", x: 0.855, y: 2.045, status: "new", label: "Columna metálica M1 (borde voladizo NO)", note: "Alineada con fachada de dorm. 2 y borde Oeste de 2.ª planta." },
    { id: "p2-c4v", shortLabel: "M2", x: 0.855, y: 6.305, status: "new", label: "Columna metálica M2 (borde voladizo O)", note: "Alineada transversalmente con eje C4/C5/C6." },
    { id: "p2-c7v", shortLabel: "M3", x: 0.855, y: 11.455, status: "new", label: "Columna metálica M3 (esquina SO)", note: "Soporta esquina SO de 2.ª y 3.ª planta." },
    // Eje central y Este (alineados con columnas de P1)
    { id: "p2-c2", shortLabel: "C2", x: 5.075, y: 1.575, status: "existing", label: "Proyección C2 (eje central N)", note: "Baja directo a columna existente C2 en 1.ª planta." },
    { id: "p2-c3", shortLabel: "C3", x: 7.985, y: 1.575, status: "existing", label: "Proyección C3 (muro E dorm. princ.)", note: "Baja directo a columna existente C3 en 1.ª planta." },
    { id: "p2-c5", shortLabel: "C5", x: 5.075, y: 6.305, status: "existing", label: "Proyección C5 (eje central / escalera)", note: "Baja directo a columna existente C5 en 1.ª planta." },
    { id: "p2-c6", shortLabel: "C6", x: 7.985, y: 6.305, status: "existing", label: "Proyección C6 (muro E descanso)", note: "Baja directo a columna existente C6 en 1.ª planta." },
    { id: "p2-c8", shortLabel: "C8", x: 5.075, y: 10.505, status: "existing", label: "Proyección C8 (eje central S)", note: "Baja directo a columna existente C8 en 1.ª planta." },
    { id: "p2-c9", shortLabel: "C9", x: 7.985, y: 10.505, status: "existing", label: "Proyección C9 (muro E dorm. 4)", note: "Baja directo a columna existente C9 en 1.ª planta." },
  ],

  furniture: [
    // Balcón
    { type: "armchair", x: 1.55, y: 0.90, w: 0.78, h: 0.78, orient: "s", label: "Sillón lounge" },
    // Dormitorio principal
    { type: "bed", x: 5.95, y: 0.80, w: 1.72, h: 1.98, size: "queen", orient: "n", label: "Cama matrimonial" },
    { type: "closet", x: 5.18, y: 1.00, w: 0.56, h: 1.75, label: "Clóset" },
    // Baño principal
    { type: "tub", x: 5.20, y: 4.38, w: 0.74, h: 1.66, label: "Tina / ducha" },
    { type: "toilet", x: 6.30, y: 5.56, w: 0.42, h: 0.52, orient: "n", label: "Inodoro" },
    { type: "basin", x: 7.12, y: 5.68, w: 0.62, h: 0.38, label: "Lavamanos" },
    // Estar escalera
    { type: "armchair", x: 5.52, y: 8.15, w: 0.84, h: 0.82, orient: "e", label: "Sillón interior" },
    // Dormitorio 2
    { type: "bed", x: 1.05, y: 2.35, w: 1.88, h: 1.55, size: "double", orient: "w", label: "Cama" },
    { type: "desk", x: 1.05, y: 4.92, w: 1.15, h: 0.55, label: "Escritorio" },
    // Baño compartido
    { type: "basin", x: 1.05, y: 5.82, w: 0.64, h: 0.38, label: "Lavamanos" },
    { type: "shower", x: 1.00, y: 6.72, w: 0.86, h: 0.96, label: "Ducha" },
    { type: "toilet", x: 2.22, y: 7.12, w: 0.42, h: 0.54, orient: "n", label: "Inodoro" },
    // Dormitorio 3
    { type: "desk", x: 1.05, y: 8.05, w: 1.15, h: 0.55, label: "Escritorio" },
    { type: "bed", x: 1.18, y: 9.48, w: 1.65, h: 1.85, size: "double", orient: "s", label: "Cama" },
    // Dormitorio 4
    { type: "bed", x: 5.82, y: 10.35, w: 1.98, h: 0.96, size: "single", orient: "e", label: "Cama" },
  ],

  exteriorObjects: [
    {
      id: "ext-poste",
      type: "pole",
      x: 0.85, y: -1.50,
      label: "Poste exterior (calle)",
      note: "Referencia de ubicación en calle Norte respecto al voladizo del balcón NO.",
    },
  ],

  dimensions: [
    // Cadena horizontal superior
    { axis: "h", y: -0.32, x1: 0.81, x2: 5.03, text: "4.22 balcón", side: "top" },
    { axis: "h", y: -0.32, x1: 5.12, x2: 7.94, text: "2.82", side: "top" },

    // Cadena horizontal inferior (anchos de franjas)
    { axis: "h", y: 12.28, x1: 0.90, x2: 3.69, text: "2.79", side: "bottom" },
    { axis: "h", y: 12.28, x1: 3.78, x2: 5.03, text: "1.25 hall", side: "bottom" },
    { axis: "h", y: 12.28, x1: 5.12, x2: 7.94, text: "2.82", side: "bottom" },

    // Cadena vertical izquierda
    { axis: "v", x: 0.45, y1: 0.50, y2: 2.00, text: "1.50", side: "left" },
    { axis: "v", x: 0.45, y1: 2.09, y2: 5.65, text: "3.56", side: "left" },
    { axis: "v", x: 0.45, y1: 5.74, y2: 7.80, text: "2.06", side: "left" },
    { axis: "v", x: 0.45, y1: 7.89, y2: 11.41, text: "3.52", side: "left" },

    // Cadena vertical derecha
    { axis: "v", x: 8.88, y1: 0.59, y2: 4.20, text: "3.61", side: "right" },
    { axis: "v", x: 8.88, y1: 4.29, y2: 6.17, text: "1.88", side: "right" },
    { axis: "v", x: 8.88, y1: 6.26, y2: 9.35, text: "3.09 esc.", side: "right" },
    { axis: "v", x: 8.88, y1: 9.44, y2: 11.41, text: "1.97", side: "right" },
  ],

  notes: [
    "Huella proyectada de 7.22 × 11.00 m con retiro aéreo Oeste de 0.81 m (activa «Huella 1.ª pl.» para ver el voladizo).",
    "El sillón junto a la escalera ocupa el estar interior sin estorbar el giro de subida.",
    "Baño principal (en suite) no tiene fachada exterior: considerar ducto de ventilación o extractor mecánico hacia cubierta.",
    "Verificar con ingeniero la transmisión de cargas de M1–M3 (borde Oeste) hacia vigas/cimentación en la cochera.",
    "Alineación sanitaria recomendada: bajante de baño compartido queda al Oeste cerca de la tubería principal.",
  ],
};
