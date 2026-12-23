/**
 * Prototipo Propuesto — 3.ª Planta (terraza techada con estructura metálica).
 * Incluye zona gym, sala social, cocineta SE, hueco/llegada correcta de escalera en L
 * (corrigiendo la omisión de Planner 5D) y reserva para futuro medio baño sobre bajante de P2.
 */
window.CasaPlan = window.CasaPlan || {};
window.CasaPlan.PROTOTIPO_P3_DATA = {
  id: "p3",
  shortLabel: "3.ª Planta",
  badge: "Prototipo · P3",
  subtitle: "Terraza techada (estructura metálica) · Gym · Sala · Cocineta SE · Llegada escalera en L",

  meta: {
    titulo: "Prototipo Propuesto — 3.ª Planta (Terraza techada)",
    codigoPredial: "048-5153-010-0-0-0-1",
    areaCatastralM2: 100.87,
    areaConstruidaM2: 78.6,
    alturaLibreM: 2.80,
    espesorMuroM: 0.09,
    sistemaEstructural: "Cubierta y pórticos metálicos livianos",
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
      { text: "Retiro aéreo O (0.81 m)", sub: "Proyección alero / cubierta", x: 0.40, y: 6.20, rotate: -90 },
    ],
  },

  houseFootprint: [
    { x: 1.65, y: 0.50 },
    { x: 8.03, y: 0.50 },
    { x: 8.03, y: 11.50 },
    { x: 0.81, y: 11.50 },
    { x: 0.81, y: 1.35 },
  ],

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
    note: "Matrícula 484833 · Plano Urbanístico No. 67 (08-jul-2015). Toda la terraza techada queda contenida dentro del ancho físico actual (8.03 m).",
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
      id: "p3-gym",
      name: "Zona Gimnasio / Terraza",
      x: 0.90, y: 0.59, w: 7.04, h: 5.58,
      points: [
        { x: 1.65, y: 0.59 },
        { x: 7.94, y: 0.59 },
        { x: 7.94, y: 6.17 },
        { x: 0.90, y: 6.17 },
        { x: 0.90, y: 1.38 },
      ],
      fill: "#f0fdf4",
      areaOverride: 38.98,
      labelPos: { x: 4.20, y: 3.10 },
      note: "Planta libre techada con estructura metálica para gimnasio y actividades sociales. Ventanales amplios hacia Norte y Oeste para ventilación cruzada.",
    },
    {
      id: "p3-sala",
      name: "Sala / Estar social",
      x: 0.90, y: 6.17, w: 4.13, h: 3.18,
      fill: "#fffbeb",
      labelPos: { x: 2.62, y: 7.65 },
      note: "Área social junto a la llegada/baranda de la escalera en L. Sofá en L con mesa de centro.",
    },
    {
      id: "p3-libre-so",
      name: "Área libre / Futuro ½ baño",
      x: 0.90, y: 9.35, w: 4.13, h: 2.06,
      fill: "#f8fafc",
      labelPos: { x: 3.70, y: 10.35 },
      note: "Espacio flexible (lounge/comedor exterior). La esquina SO (x = 0.90 → 2.85) coincide con la bajante húmeda del baño compartido de 2.ª planta para un eventual medio baño.",
    },
    {
      id: "p3-cocineta",
      name: "Cocineta y Barra",
      x: 5.12, y: 9.44, w: 2.82, h: 1.97,
      fill: "#ffedd5",
      labelPos: { x: 6.45, y: 10.30 },
      note: "Cocineta compacta al fondo Sureste con mesón (cocina + lavaplatos) y barra/isla de servicio. Confirmar bajante de desagüe y punto de agua.",
    },
  ],

  // Hueco y llegada de escalera en L desde 2.ª planta (corregido respecto a Planner 5D)
  stairs: {
    id: "p3-escalera",
    name: "Hueco y llegada escalera en L",
    mode: "arrival",
    x: 5.12, y: 6.26,
    note: "Hueco de escalera que sube desde la 2.ª planta (no se dibujó en el boceto de Planner 5D). Protegido con baranda de seguridad de altura mínima 0.95 m en lados Norte, Oeste y Sur.",
    runs: [
      { x: 5.12, y: 6.26, w: 1.83, h: 0.94, steps: 7, dir: "east" },
      { x: 6.95, y: 7.20, w: 0.99, h: 2.15, steps: 8, dir: "south" },
    ],
    landing: { x: 6.95, y: 6.26, w: 0.99, h: 0.94 },
    voidBox: { x: 5.12, y: 6.26, w: 2.82, h: 3.09 },
    arrowPoints: [
      [5.25, 6.73],
      [7.44, 6.73],
      [7.44, 9.20],
    ],
    railingLines: [
      { x1: 5.12, y1: 6.26, x2: 7.94, y2: 6.26 },
      { x1: 5.12, y1: 6.26, x2: 5.12, y2: 7.20 },
      { x1: 5.12, y1: 7.20, x2: 6.95, y2: 7.20 },
      { x1: 6.95, y1: 7.20, x2: 6.95, y2: 9.35 },
    ],
    label: { x: 6.02, y: 6.50, text: "LLEGADA" },
  },

  // Reserva opcional punteada para futuro ½ baño (alineada a P2)
  futureZones: [
    {
      id: "p3-futuro-bano",
      x: 0.90, y: 9.44, w: 1.95, h: 1.97,
      title: "Futuro ½ baño",
      sub: "Eje húmedo P2",
      note: "Sugerencia arquitectónica: alinear un posible medio baño social con la columna húmeda del baño compartido de 2.ª planta (x = 0.90 → 2.85).",
    },
  ],

  walls: [
    // Perímetro exterior completo (muro bajo o cerramiento con ventanales)
    { x: 7.94, y: 0.50, w: 0.09, h: 11.00, kind: "new" },
    { x: 1.65, y: 0.50, w: 6.38, h: 0.09, kind: "new" },
    { x: 0.81, y: 1.35, w: 0.09, h: 10.15, kind: "new" },
    { x: 0.81, y: 11.41, w: 7.22, h: 0.09, kind: "new" },
    // Chaflán NO (muro delgado / ventanal)
    { x: 5.03, y: 6.26, w: 0.09, h: 3.09, kind: "railing" },
    { x: 5.03, y: 6.17, w: 3.00, h: 0.09, kind: "railing" },
  ],

  openings: [
    { type: "railing-diag", x1: 0.81, y1: 1.35, x2: 1.65, y2: 0.50 },
    // Ventanales amplios hacia calles Norte y Oeste
    { type: "window", x: 2.30, y: 0.50, width: 2.20, orient: "h" },
    { type: "window", x: 5.40, y: 0.50, width: 1.85, orient: "h" },
    { type: "window", x: 0.81, y: 2.20, width: 2.20, orient: "v" },
    { type: "window", x: 0.81, y: 6.30, width: 2.10, orient: "v" },
    { type: "window", x: 5.60, y: 11.41, width: 1.65, orient: "h" },
  ],

  columns: [
    { id: "p3-c1v", shortLabel: "M1", x: 0.855, y: 2.045, status: "new", label: "Columna metálica M1 (cubierta)", note: "Soporta pórtico metálico Norte-Oeste." },
    { id: "p3-c4v", shortLabel: "M2", x: 0.855, y: 6.305, status: "new", label: "Columna metálica M2 (cubierta)", note: "Soporta pórtico metálico central." },
    { id: "p3-c7v", shortLabel: "M3", x: 0.855, y: 11.455, status: "new", label: "Columna metálica M3 (cubierta)", note: "Soporta pórtico metálico Sur-Oeste." },
    { id: "p3-c2", shortLabel: "C2", x: 5.075, y: 1.575, status: "existing", label: "Eje C2 (cubierta metálica)", note: "Alineado con C2 de 1.ª y 2.ª planta." },
    { id: "p3-c3", shortLabel: "C3", x: 7.985, y: 1.575, status: "existing", label: "Eje C3 (muro E cubierta)", note: "Alineado con C3 de 1.ª y 2.ª planta." },
    { id: "p3-c5", shortLabel: "C5", x: 5.075, y: 6.305, status: "existing", label: "Eje C5 (hueco escalera)", note: "Alineado con C5 de 1.ª y 2.ª planta." },
    { id: "p3-c6", shortLabel: "C6", x: 7.985, y: 6.305, status: "existing", label: "Eje C6 (muro E escalera)", note: "Alineado con C6 de 1.ª y 2.ª planta." },
    { id: "p3-c8", shortLabel: "C8", x: 5.075, y: 10.505, status: "existing", label: "Eje C8 (cocineta)", note: "Alineado con C8 de 1.ª y 2.ª planta." },
    { id: "p3-c9", shortLabel: "C9", x: 7.985, y: 10.505, status: "existing", label: "Eje C9 (esquina SE cubierta)", note: "Alineado con C9 de 1.ª y 2.ª planta." },
  ],

  furniture: [
    // Gym
    { type: "gym-bench", x: 5.85, y: 1.95, w: 1.45, h: 0.72, label: "Banca pesas" },
    // Sala social junto a la escalera
    { type: "sofa-l", x: 3.15, y: 6.65, w: 1.72, h: 1.85, orient: "se", label: "Sofá en L" },
    { type: "table-round", x: 2.55, y: 7.55, r: 0.36, label: "Mesa centro" },
    // Cocineta SE
    { type: "kitchenette", x: 5.30, y: 10.72, w: 2.55, h: 0.62, label: "Cocineta (cocina + lavaplatos)" },
    { type: "bar-island", x: 5.35, y: 9.75, w: 2.25, h: 0.48, label: "Barra / isla" },
  ],

  exteriorObjects: [
    {
      id: "ext-poste",
      type: "pole",
      x: 0.85, y: -1.50,
      label: "Poste exterior (calle)",
      note: "Referencia exterior en calle Norte.",
    },
  ],

  dimensions: [
    { axis: "h", y: -0.32, x1: 0.81, x2: 8.03, text: "7.22 ancho cubierta", side: "top" },
    { axis: "h", y: 12.28, x1: 0.90, x2: 5.03, text: "4.13 sala / libre", side: "bottom" },
    { axis: "h", y: 12.28, x1: 5.12, x2: 7.94, text: "2.82 cocineta", side: "bottom" },

    { axis: "v", x: 0.45, y1: 0.59, y2: 6.17, text: "5.58 gym", side: "left" },
    { axis: "v", x: 0.45, y1: 6.17, y2: 9.35, text: "3.18 sala", side: "left" },
    { axis: "v", x: 0.45, y1: 9.35, y2: 11.41, text: "2.06 libre", side: "left" },

    { axis: "v", x: 8.88, y1: 0.59, y2: 6.17, text: "5.58", side: "right" },
    { axis: "v", x: 8.88, y1: 6.26, y2: 9.35, text: "3.09 esc.", side: "right" },
    { axis: "v", x: 8.88, y1: 9.44, y2: 11.41, text: "1.97", side: "right" },
  ],

  notes: [
    "Terraza techada completamente con estructura metálica liviana (por economía y rapidez de montaje).",
    "Se dibuja el hueco y llegada de la escalera en L (omitido en Planner 5D) protegido con baranda de seguridad ≥ 0.95 m.",
    "La zona punteada SO coincide con el baño compartido de 2.ª planta para facilitar un futuro medio baño sin cruzar tuberías.",
    "La cocineta SE requiere punto de agua y bajante sanitaria vertical alineada con los baños/cuarto inferior.",
    "Considerar pendiente de cubierta metálica, canaletas y bajante pluvial hacia el patio Oeste.",
  ],
};
