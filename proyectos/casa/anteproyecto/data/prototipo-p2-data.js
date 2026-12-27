/**
 * Prototipo Propuesto — 2.ª Planta (estructura metálica liviana, 4 dormitorios + 2 baños + balcón).
 * Huella de voladizo Oeste: x = 0.81 → 8.03 (7.22 m), y = 0.50 → 11.50 (11.00 m), con chaflán NO.
 * Escalera en L con doble abanico a 30° alineada exactamente con 1.ª y 3.ª planta (x = 5.12→7.94, y = 6.26→9.35).
 */
window.CasaPlan = window.CasaPlan || {};
window.CasaPlan.PROTOTIPO_P2_DATA = {
  id: "p2",
  shortLabel: "2.ª Planta",
  badge: "Prototipo · P2",
  subtitle: "4 dormitorios · 2 baños · Balcón NO · Escalera en L doble abanico · h libre 2.75 m / piso-piso 3.15 m",

  meta: {
    titulo: "Prototipo Propuesto — 2.ª Planta",
    codigoPredial: "048-5153-010-0-0-0-1",
    areaCatastralM2: 100.87,
    areaConstruidaM2: 78.6,
    alturaLibreM: 2.75,
    nivelPisoAPisoM: 3.15,
    nivelPisoTerminadoM: 3.20,
    espesorEntrepisoM: 0.40,
    espesorMuroM: 0.09,
    sistemaEstructural: "Pilares y losa metálica (steel deck) + paredes de bloque 9 cm (NPT +3.20 m)",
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

  // Plantas inferiores disponibles como huella/calco (reutiliza PROTOTIPO_P1_DATA sin duplicar geometría)
  refFloors: ["p1"],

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
      dimsLabel: "4.22 × 1.50 m",
      note: "Balcón exterior con chaflán NO sobre la cochera. Acceso desde el hall central; espacio para sillón lounge.",
    },
    {
      id: "p2-dorm-principal",
      name: "Dorm. Principal",
      x: 5.12, y: 0.59, w: 2.82, h: 4.04,
      points: [
        { x: 5.12, y: 0.59 },
        { x: 7.94, y: 0.59 },
        { x: 7.94, y: 4.20 },
        { x: 6.90, y: 4.20 },
        { x: 6.90, y: 4.63 },
        { x: 5.12, y: 4.63 },
      ],
      fill: "#dbeafe",
      areaOverride: 10.95,
      labelPos: { x: 6.48, y: 3.25 },
      dimsLabel: "2.82 × 3.61/4.04 m",
      note: "Dormitorio principal en suite (esquina NE) ampliado +0.43 m al Suroeste sobre la zona principal del baño. Clóset en pared Oeste, cama matrimonial bajo ventana Norte y acceso directo al baño privado.",
    },
    {
      id: "p2-bano-principal",
      name: "Baño Principal",
      x: 5.12, y: 4.29, w: 2.82, h: 1.88,
      points: [
        { x: 5.12, y: 4.72 },
        { x: 6.99, y: 4.72 },
        { x: 6.99, y: 4.29 },
        { x: 7.94, y: 4.29 },
        { x: 7.94, y: 6.17 },
        { x: 5.12, y: 6.17 },
      ],
      fill: "#e0f2fe",
      areaOverride: 4.50,
      compact: true,
      labelPos: { x: 6.44, y: 5.06 },
      dimsLabel: "2.82 × 1.45/1.88 m",
      note: "Baño en suite con tramo principal de 1.45 m y nicho Este de 0.95 × 1.88 m para la tina/ducha. Pared húmeda única al Sur: inodoro al Oeste junto a DH-C, lavamanos con mueble al centro y tina/ducha al Este. Prever extractor mecánico por DH-C.",
    },
    {
      id: "p2-dorm-2",
      name: "Dormitorio 2",
      x: 0.90, y: 2.09, w: 2.79, h: 4.17,
      fill: "#f8fafc",
      labelPos: { x: 2.30, y: 4.68 },
      note: "Dormitorio secundario NO ampliado hasta el eje M2 / Pórtico Y2 (2.79 × 4.17 m), con acceso directo desde el hall central, ventana al balcón frontal, cama matrimonial y escritorio.",
    },
    {
      id: "p2-bano-compartido",
      name: "Baño Compartido",
      x: 0.90, y: 6.35, w: 2.79, h: 1.45,
      fill: "#e0f2fe",
      compact: true,
      labelPos: { x: 2.46, y: 6.72 },
      note: "Baño compartido lineal (2.79 × 1.45 m) con pared húmeda única al Sur: ducha amplia al Oeste bajo ventana alta, inodoro al centro alineado directo con el ducto DH-O (x = 2.28) y lavamanos con mueble al Este libre del giro de la puerta.",
    },
    {
      id: "p2-hall",
      name: "Hall / Pasillo",
      x: 3.78, y: 2.09, w: 1.25, h: 7.26,
      fill: "#f1f5f9",
      labelPos: { x: 4.40, y: 5.50 },
      note: "Eje de circulación central de 1.25 m libres. Conecta balcón NO, todos los dormitorios, baño compartido, estar interior y escalera en L.",
    },
    {
      id: "p2-estar-esc",
      name: "Estar escalera",
      x: 5.12, y: 7.21, w: 1.87, h: 2.14,
      fill: "#fef9c3",
      labelPos: { x: 5.85, y: 8.68 },
      note: "Estar interior completo (1.87 × 2.14 m = 4.00 m², sin m² perdidos) junto a la escalera en L. Recibe al Sur (y = 8.31 → 9.35) la llegada limpia hacia el Oeste desde el Abanico SE directo al Hall central.",
    },
    {
      id: "p2-dorm-3",
      name: "Dormitorio 3",
      x: 0.90, y: 7.89, w: 2.79, h: 3.52,
      fill: "#f8fafc",
      labelPos: { x: 2.28, y: 8.95 },
      note: "Dormitorio secundario SO con escritorio Norte, cama matrimonial Sur y ventana al Oeste.",
    },
    {
      id: "p2-dorm-4",
      name: "Dormitorio 4",
      x: 3.78, y: 9.44, w: 4.16, h: 1.97,
      fill: "#f8fafc",
      labelPos: { x: 6.45, y: 9.84 },
      note: "Dormitorio secundario SE ampliado hasta el eje Oeste del hall (4.16 × 1.97 m) con acceso directo desde el remate Sur del pasillo (y = 9.35). La proyección de la columna existente C8 (5.075, 10.505) queda integrada dentro del ambiente, libre respecto a cama y puerta.",
    },
  ],

  // Escalera en L con doble abanico a 30° alineada con P1 y P3 (18C · 3.15 m)
  stairs: {
    id: "p2-escalera",
    name: "Escalera en L · doble abanico (sube a 3.ª pl. · 3.15 m)",
    mode: "up",
    x: 5.12, y: 6.26,
    note: "Escalera en L pura de 0.95 m libres en caja 2.82 × 3.09 m (x = 5.12→7.94, y = 6.26→9.35). Salva 3.15 m piso a piso (NPT +3.20 → +6.35 m) con 18 contrahuellas de 17.50 cm y huellas rectas de 26.7–27.5 cm (Blondel 2C+H = 60.0–62.5 cm). Abanico 1 NE (+1.40→+1.75 m) y Abanico 2 SE (+2.63→+2.98 m) relativos a NPT P2; salida frontal al Oeste en x = 6.99 hacia el área libre de P3 (4.00 m²).",
    runs: [
      { x: 5.12, y: 6.26, w: 1.87, h: 0.95, steps: 7, dir: "east" },
      { x: 6.99, y: 7.21, w: 0.95, h: 1.10, steps: 4, dir: "south" },
    ],
    landings: [
      { x: 6.99, y: 6.26, w: 0.95, h: 0.95, winder: { pivot: "sw", steps: 3 }, elevationLabel: "+1.40" },
      { x: 6.99, y: 8.31, w: 0.95, h: 1.04, winder: { pivot: "nw", steps: 3 }, elevationLabel: "+2.63", labelAtBottom: true },
    ],
    arrowPoints: [
      [5.25, 6.735],
      [7.465, 6.735],
      [7.465, 8.83],
      [6.82, 8.83],
    ],
    railingLines: [
      { x1: 5.12, y1: 7.21, x2: 6.99, y2: 7.21 },
      { x1: 6.99, y1: 7.21, x2: 6.99, y2: 8.31 },
    ],
    label: { x: 6.05, y: 6.50, text: "SUBE →" },
    specs: {
      tipo: "En L (doble abanico 30°)",
      anchoLibreM: 0.95,
      desnivelM: 3.15,
      contrahuellas: 18,
      contrahuellaCm: "17.50",
      huellaCm: "26.7–27.5",
      blondelCm: "60.0–62.5",
      tramos: "7p (1.87 m) + Abanico NE (3p) + 4p (1.10 m) + Abanico SE (3p)",
      descansos: "Abanico NE +1.40→+1.75 m · Abanico SE +2.63→+2.98 m (rel. P2)",
      galiboEntreTramos: "≥ 2.90 m entre vuelos superpuestos",
    },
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
    { x: 3.69, y: 2.00, w: 0.09, h: 9.50, kind: "new" },

    // Divisiones franja Este (muro escalonado Dorm. Principal / Baño Principal: 1.45 m libres + nicho tina 1.88 m)
    { x: 5.03, y: 4.63, w: 1.96, h: 0.09, kind: "new" },
    { x: 6.90, y: 4.20, w: 0.09, h: 0.52, kind: "new" },
    { x: 6.90, y: 4.20, w: 1.13, h: 0.09, kind: "new" },
    { x: 5.03, y: 6.17, w: 3.00, h: 0.09, kind: "new" },
    { x: 3.69, y: 9.35, w: 4.34, h: 0.09, kind: "new" },

    // Divisiones franja Oeste (muro Norte del baño alineado con M2 / Pórtico Y2 en y = 6.26)
    { x: 0.81, y: 6.26, w: 2.97, h: 0.09, kind: "new" },
    { x: 0.81, y: 7.80, w: 2.97, h: 0.09, kind: "new" },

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
    { type: "door", x: 5.22, y: 4.675, width: 0.72, orient: "h", swing: "se" },
    // Ventana dorm. 2 hacia balcón
    { type: "window", x: 1.65, y: 2.00, width: 1.35, orient: "h" },
    // Puerta dorm. 2
    { type: "door", x: 3.735, y: 5.38, width: 0.80, orient: "v", swing: "sw" },
    // Puerta baño compartido
    { type: "door", x: 3.735, y: 6.46, width: 0.72, orient: "v", swing: "sw" },
    // Ventana alta baño compartido Oeste
    { type: "window", x: 0.81, y: 6.68, width: 0.80, orient: "v" },
    // Puerta dorm. 3
    { type: "door", x: 3.735, y: 8.00, width: 0.80, orient: "v", swing: "sw" },
    // Ventana dorm. 3 Oeste
    { type: "window", x: 0.81, y: 8.85, width: 1.25, orient: "v" },
    // Puerta dorm. 4 (desde remate Sur del hall)
    { type: "door", x: 3.92, y: 9.395, width: 0.80, orient: "h", swing: "se" },
    // Ventana dorm. 4 Sur
    { type: "window", x: 6.00, y: 11.41, width: 1.20, orient: "h" },
  ],

  columns: [
    // Borde Oeste del voladizo (estructura metálica)
    {
      id: "p2-c4v", shortLabel: "M2", x: 0.855, y: 6.305, status: "new",
      label: "Columna metálica M2 (borde voladizo O)",
      note: "Alineada transversalmente con eje C4/C5/C6.",
      specs: [
        { label: "Perfil ref. (100% metal)", value: "Tubo estructural 150×150×4–6 mm o perfil HEB 160; luz de 4.22 m hacia C5 (holgada en acero sin C4).", tone: "info" },
        { label: "Descarga en P1", value: "Apeada sobre Pórtico Y2 en x = 0.855 (~62% cae a P-O2, ~38% a C4); exige rigidizadores de alma abajo.", tone: "warn" },
      ],
    },
    // Eje central y Este (alineados con columnas de P1)
    {
      id: "p2-c2", shortLabel: "C2", x: 5.075, y: 1.575, status: "existing",
      label: "Proyección C2 (eje central N)",
      note: "Baja directo a columna existente C2 en 1.ª planta.",
      specs: [
        { label: "Perfil y transición P1→P2", value: "Columna metálica 150×150–175×175 mm / HEB 160 sobre placa base + pernos en cabeza de hormigón P1 (+3.20 m).", tone: "info" },
        { label: "Carga / zapata abajo", value: "Acumula ~17–19 ton servicio en P1 (Gym P3 + bloque P2 + volado Norte): exige calicata y probable recalce en P1.", tone: "danger" },
      ],
    },
    {
      id: "p2-c3", shortLabel: "C3", x: 7.985, y: 1.575, status: "existing",
      label: "Proyección C3 (muro E dorm. princ.)",
      note: "Baja directo a columna existente C3 en 1.ª planta.",
      specs: [
        { label: "Perfil y transición P1→P2", value: "Columna metálica 150×150 mm ref. sobre placa base + pernos en P1 (+3.20 m).", tone: "info" },
        { label: "Sismo / muro Este", value: "Eje del muro ciego Este (~9–12 ton servicio en P1): pórtico rígido metálico sin diagonales; balancear rigidez con eje Oeste.", tone: "warn" },
      ],
    },
    {
      id: "p2-c5", shortLabel: "C5", x: 5.075, y: 6.305, status: "existing",
      label: "Proyección C5 (eje central / escalera)",
      note: "Baja directo a columna existente C5 en 1.ª planta.",
      specs: [
        { label: "Perfil y transición P1→P2", value: "Columna metálica 150×150–175×175 mm / HEB 160 sobre placa base + pernos en cabeza de hormigón P1 (+3.20 m).", tone: "info" },
        { label: "Carga / zapata abajo", value: "Eje más cargado (~22–24 ton servicio en P1; plinto ~1.60×1.60 m): calicata obligatoria y probable recalce/encamisado abajo.", tone: "danger" },
      ],
    },
    {
      id: "p2-c6", shortLabel: "C6", x: 7.985, y: 6.305, status: "existing",
      label: "Proyección C6 (muro E descanso)",
      note: "Baja directo a columna existente C6 en 1.ª planta.",
      specs: [
        { label: "Perfil y transición P1→P2", value: "Columna metálica 150×150 mm ref. sobre placa base + pernos en P1 (+3.20 m).", tone: "info" },
        { label: "Sismo / muro Este", value: "Nodo clave del pórtico rígido metálico Este (~10–13 ton servicio en P1; sin diagonales).", tone: "warn" },
      ],
    },
    {
      id: "p2-c8", shortLabel: "C8", x: 5.075, y: 10.505, status: "existing",
      label: "Proyección C8 (eje central S)",
      note: "Baja directo a columna existente C8 en 1.ª planta.",
      specs: [
        { label: "Perfil y transición P1→P2", value: "Columna metálica 150×150–175×175 mm / HEB 160 sobre placa base + pernos en cabeza de hormigón P1 (+3.20 m).", tone: "info" },
        { label: "Carga / zapata abajo", value: "Acumula ~15–17 ton servicio en P1: calicata y verificación de plinto recomendada antes de ampliar.", tone: "warn" },
      ],
    },
    {
      id: "p2-c9", shortLabel: "C9", x: 7.985, y: 10.505, status: "existing",
      label: "Proyección C9 (muro E dorm. 4)",
      note: "Baja directo a columna existente C9 en 1.ª planta.",
      specs: [
        { label: "Perfil y transición P1→P2", value: "Columna metálica 150×150 mm ref. sobre placa base + pernos en P1 (+3.20 m).", tone: "info" },
        { label: "Sismo / muro Este", value: "Cierre Sur del pórtico rígido longitudinal Este (~8–11 ton servicio en P1).", tone: "info" },
      ],
    },
    {
      id: "p2-c3b",
      shortLabel: "C3b",
      x: 7.985,
      y: 4.65,
      status: "new",
      label: "Columna metálica C3b (muro Este — apoyo viga Gym)",
      note: "Continúa en perfil metálico sobre el pilar C3b de P1 (embebida en el muro medianero de bloque Este tras Baño Principal). Sirve de apoyo Este para la viga metálica transversal y = 4.65 bajo el piso del Gimnasio de P3.",
      specs: [
        { label: "Apoyo piso Gym / bloque", value: "Recibe la viga transversal y = 4.65 para rigidizar la losa steel deck bajo el Gym P3 y controlar flecha (L/480) sobre paredes de bloque.", tone: "info" },
      ],
    },
    {
      id: "p2-m1b",
      shortLabel: "M1b",
      x: 0.855,
      y: 4.65,
      status: "new",
      label: "Columna metálica M1b (control vibración y flecha bloque)",
      note: "Columna metálica en P2 descargando sobre el puente P-O1 → C1b de P1 (oculta en el muro de bloque Oeste de Dorm. 2). Acortar la luz de 4.73 m a 3.08 + 1.65 m elimina vibraciones del Gym P3 y evita que la viga flecte y fisure la mampostería de bloque.",
    },
    {
      id: "p2-m3r",
      shortLabel: "M3'",
      x: 0.855,
      y: 10.505,
      status: "new",
      label: "Reubicar columna metálica M3 → M3' (eje Y3)",
      note: "Mover la columna metálica M3 desde y = 11.455 m hacia y = 10.505 m para descargar directo sobre el cruce Pórtico Y3 × Viga I Oeste. Con paredes de bloque normal en la fachada Sur, la viga metálica continua IPE/W sobre M3' debe dimensionarse para el volado de 0.95 m con control de flecha (L/480).",
    },
    {
      id: "p2-m1r",
      shortLabel: "M1'",
      x: 0.855,
      y: 1.575,
      status: "new",
      label: "Alinear columna metálica M1 → M1' (eje Y1)",
      note: "Columna metálica (tubo cuadrado/H) ubicada sobre la baranda Oeste del Balcón NO (x=0.855, y=1.575), a plomo con Pórtico Y1 y Viga I Oeste de P1. Cierra el pórtico metálico Y1 en P2/P3 dejando un volado frontal limpio de 1.07 m al Norte sin estorbar el balcón ni la ventana de Dorm. 2.",
    },
    {
      id: "p2-c6b",
      shortLabel: "C6b",
      x: 7.985,
      y: 9.35,
      status: "new",
      label: "Columna metálica C6b (apoyo brochal y muro Dorm. 4)",
      note: "Columna metálica alineada con C6b de P1 en el muro medianero Este. Sube solo en P2 (hasta nivel de piso P3, +6.35 m) para recibir el brochal metálico Sur del hueco de escalera y el muro de bloque de 9 cm del Dormitorio 4; no necesita seguir hasta el techo de P3.",
    },
  ],

  // Vigas y pórticos estructurales aprobados
  beams: [
    {
      id: "p2-v-y1",
      shortLabel: "Pórtico met. Y1",
      x1: 0.855,
      y1: 1.575,
      x2: 7.985,
      y2: 1.575,
      kind: "portal",
      spanM: 7.13,
      label: "Pórtico metálico Y1 (M1'–C2–C3 · entrepiso P2→P3)",
      note: "Viga metálica principal (IPE/W) con uniones rígidas a momento en el eje Y1 (x = 0.855 → 7.985, luz 7.13 m con apoyo intermedio en C2). Sostiene la losa steel deck de P3, el cerramiento de bloque normal (9 cm) y el volado frontal de 1.07 m.",
      specs: [
        { label: "Pórtico rígido (sin diagonales)", value: "Conexiones rígidas a momento IPE/W para resistir sismo en E–O junto con muros de bloque normal (9 cm).", tone: "info" },
        { label: "Control de flecha", value: "Dimensionar con límite estricto L/480 en luz y volado de 1.07 m para evitar grietas en el bloque.", tone: "warn" },
      ],
    },
    {
      id: "p2-v-borde-o",
      shortLabel: "Viga met. Oeste",
      x1: 0.855,
      y1: 1.575,
      x2: 0.855,
      y2: 10.505,
      kind: "main",
      spanM: 8.93,
      label: "Viga metálica longitudinal Oeste (M1'–M1b–M2–M3')",
      note: "Perfil metálico IPE/W continuo en el eje x = 0.855 m sobre las 4 columnas metálicas (M1', M1b, M2, M3'). Sostiene las paredes de bloque normal (9 cm) de la fachada Oeste y los volados de 1.07 m al Norte y 0.95 m al Sur.",
      specs: [
        { label: "Pórtico rígido N–S", value: "Uniones rígidas a momento sin diagonales; equilibra rigidez lateral frente al eje Este.", tone: "info" },
        { label: "Control de flecha (volados)", value: "Con muro de bloque en volados de 1.07 m (N) y 0.95 m (S), verificar flecha L/480 para evitar fisuras.", tone: "warn" },
      ],
    },
    {
      id: "p2-v-central",
      shortLabel: "Viga met. central",
      x1: 5.075,
      y1: 1.575,
      x2: 5.075,
      y2: 10.505,
      kind: "main",
      spanM: 8.93,
      label: "Viga metálica longitudinal central (C2–C5–C8)",
      note: "Perfil metálico principal (IPE/W) continuo sobre las columnas metálicas C2, C5 y C8 (luces de 4.73 m y 4.20 m). Salva los 4.20 m entre C5 y C8 cargando el brochal de escalera y las paredes de bloque normal (9 cm) sin requerir columna C5b.",
      specs: [
        { label: "Pórtico rígido central", value: "Eje N–S maestro de la losa steel deck; recibe muros de bloque 9 cm y brochales de escalera sin columna C5b.", tone: "info" },
        { label: "Control de flecha", value: "Limitar flecha a L/480 en las luces de 4.73 m y 4.20 m para proteger la mampostería.", tone: "warn" },
      ],
    },
    {
      id: "p2-v-po1",
      shortLabel: "Viga met. y=4.65",
      x1: 0.855,
      y1: 4.65,
      x2: 7.985,
      y2: 4.65,
      kind: "portal",
      spanM: 7.13,
      label: "Viga metálica transversal y = 4.65 (M1b → C3b · piso Gym)",
      note: "Viga metálica transversal continua (x = 0.855 → 7.985, apoyada en M1b, eje central y C3b) en el entrepiso P2→P3. Clave para rigidizar la losa steel deck bajo el Gimnasio de P3 y evitar fisuras en paredes de bloque.",
    },
    {
      id: "p2-v-y2",
      shortLabel: "Pórtico met. Y2",
      x1: 0.855,
      y1: 6.305,
      x2: 7.985,
      y2: 6.305,
      kind: "portal",
      spanM: 7.13,
      label: "Pórtico metálico central Y2 (M2–C5–C6)",
      note: "Viga metálica principal (IPE/W) entre M2, C5 y C6 (x = 0.855 → 7.985) en el entrepiso P2→P3. Recibe el steel deck y el borde Norte del hueco de la escalera metálica hacia P3.",
    },
    {
      id: "p2-v-y3",
      shortLabel: "Pórtico met. Y3",
      x1: 0.855,
      y1: 10.505,
      x2: 7.985,
      y2: 10.505,
      kind: "portal",
      spanM: 7.13,
      label: "Pórtico metálico trasero Y3 (M3'–C8–C9)",
      note: "Viga metálica principal (IPE/W) con uniones rígidas a momento entre M3', C8 y C9 (x = 0.855 → 7.985) en el entrepiso P2→P3. Sostiene el área social/cocineta de P3 y el volado Sur de 0.95 m con cerramiento de bloque.",
    },
    {
      id: "p2-v-esc",
      shortLabel: "Brochal met. Sur",
      x1: 5.075,
      y1: 9.35,
      x2: 7.985,
      y2: 9.35,
      kind: "header",
      spanM: 2.91,
      label: "Brochal metálico Sur hueco escalera (entrepiso P2→P3)",
      note: "Perfil metálico (IPE o canal C doble) soldado/empernado entre la viga central C5–C8 y C6b/viga Este en y = 9.35 m. Enmarca el borde Sur del hueco de escalera en la losa steel deck y recibe el remate del muro de bloque del Dorm. 4.",
    },
    {
      id: "p2-v-esc-int-ns",
      shortLabel: "Brochal met. N–S",
      x1: 6.99,
      y1: 7.21,
      x2: 6.99,
      y2: 9.35,
      kind: "header",
      spanM: 2.14,
      label: "Brochal metálico interior N–S hueco escalera (x = 6.99)",
      note: "Perfil metálico (canal/IPE liviano) en x = 6.99 m entre y = 7.21 y y = 9.35 m. Recibe el desembarque de la escalera metálica en L y sirve de borde rígido para el steel deck y la baranda metálica.",
    },
    {
      id: "p2-v-esc-int-eo",
      shortLabel: "Brochal met. E–O",
      x1: 5.075,
      y1: 7.21,
      x2: 6.99,
      y2: 7.21,
      kind: "header",
      spanM: 1.92,
      label: "Brochal metálico interior E–O hueco escalera (y = 7.21)",
      note: "Perfil metálico liviano (y = 7.21 m) soldado/empernado entre el brochal x = 6.99 y la viga central C5–C8 para cerrar el recorte en L del entrepiso metálico sin columnas extras.",
    },
    {
      id: "p2-v-borde-e",
      shortLabel: "Viga met. Este",
      x1: 7.985,
      y1: 1.575,
      x2: 7.985,
      y2: 10.505,
      kind: "main",
      spanM: 8.93,
      label: "Viga metálica longitudinal Este (C3–C3b–C6–C6b–C9)",
      note: "Perfil metálico longitudinal (IPE/W) con uniones rígidas en el lindero Este que amarra C3–C3b–C6–C6b–C9 en la losa P2→P3 (steel deck). Completa el marco sísmico rígido en N–S (sin usar diagonales), carga el cerramiento de bloque y recibe el brochal Sur de escalera.",
    },
  ],

  furniture: [
    // Balcón
    { type: "armchair", x: 1.55, y: 0.90, w: 0.78, h: 0.78, orient: "s", label: "Sillón lounge" },
    // Dormitorio principal
    { type: "bed", x: 5.95, y: 0.80, w: 1.72, h: 1.98, size: "queen", orient: "n", label: "Cama matrimonial" },
    { type: "closet", x: 5.18, y: 1.00, w: 0.56, h: 1.75, label: "Clóset" },
    // Baño principal (pared húmeda Sur: inodoro Oeste, lavamanos centro, tina en nicho Este)
    { type: "toilet", x: 5.36, y: 5.56, w: 0.42, h: 0.54, orient: "n", label: "Inodoro" },
    { type: "basin", x: 6.08, y: 5.70, w: 0.80, h: 0.40, label: "Lavamanos con mueble" },
    { type: "tub", x: 7.12, y: 4.40, w: 0.74, h: 1.66, label: "Tina / ducha" },
    // Estar escalera (zona Norte, dejando libre el desembarque Sur y = 8.31 → 9.35)
    { type: "armchair", x: 5.95, y: 7.42, w: 0.84, h: 0.82, orient: "w", label: "Sillón interior" },
    // Dormitorio 2
    { type: "bed", x: 1.05, y: 2.35, w: 1.88, h: 1.55, size: "double", orient: "w", label: "Cama" },
    { type: "desk", x: 1.05, y: 5.56, w: 1.25, h: 0.56, label: "Escritorio" },
    // Baño compartido (distribución lineal con pared húmeda única al Sur)
    { type: "shower", x: 0.96, y: 6.41, w: 0.84, h: 1.33, label: "Ducha amplia" },
    { type: "toilet", x: 2.07, y: 7.20, w: 0.42, h: 0.54, orient: "n", label: "Inodoro" },
    { type: "basin", x: 2.78, y: 7.34, w: 0.84, h: 0.40, label: "Lavamanos con mueble" },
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
    { axis: "h", y: -0.32, x1: 5.12, x2: 7.94, text: "2.82 dorm. P", side: "top" },

    // Cadena horizontal inferior (anchos en borde Sur)
    { axis: "h", y: 12.28, x1: 0.90, x2: 3.69, text: "2.79 dorm. 3", side: "bottom" },
    { axis: "h", y: 12.28, x1: 3.78, x2: 7.94, text: "4.16 dorm. 4", side: "bottom" },

    // Cadena vertical izquierda
    { axis: "v", x: 0.45, y1: 0.50, y2: 2.00, text: "1.50 balc.", side: "left" },
    { axis: "v", x: 0.45, y1: 2.09, y2: 6.26, text: "4.17 D.2", side: "left" },
    { axis: "v", x: 0.45, y1: 6.35, y2: 7.80, text: "1.45 baño", side: "left" },
    { axis: "v", x: 0.45, y1: 7.89, y2: 11.41, text: "3.52 D.3", side: "left" },

    // Cadena vertical derecha
    { axis: "v", x: 8.88, y1: 0.59, y2: 4.20, text: "3.61 D.P", side: "right" },
    { axis: "v", x: 8.88, y1: 4.29, y2: 6.17, text: "1.88 baño", side: "right" },
    { axis: "v", x: 8.88, y1: 6.26, y2: 7.21, text: "0.95 A1", side: "right" },
    { axis: "v", x: 8.88, y1: 7.21, y2: 8.31, text: "1.10 (4p)", side: "right" },
    { axis: "v", x: 8.88, y1: 8.31, y2: 9.35, text: "1.04 A2", side: "right" },
    { axis: "v", x: 8.88, y1: 9.44, y2: 11.41, text: "1.97 D.4", side: "right" },

    // Cotas interiores de escalera en L (doble abanico, ancho 0.95 m)
    { axis: "v", x: 5.20, y1: 6.26, y2: 7.21, text: "0.95", side: "right" },
    { axis: "h", y: 7.11, x1: 5.12, x2: 6.99, text: "1.87 (7p)", side: "top" },
    { axis: "h", y: 7.75, x1: 6.99, x2: 7.94, text: "0.95", side: "top" },

    // Cota interior tramo principal Baño Principal (1.45 m)
    { axis: "v", x: 6.99, y1: 4.72, y2: 6.17, text: "1.45", side: "left" },
  ],

  notes: [
    {
      title: "Pilares/losa metálica y paredes de bloque",
      tone: "info",
      items: [
        { label: "Cargas y losa", text: "~57 ton servicio en P2 (~525 kg/m² muerta por steel deck + bloque 9 cm enlucido + 200 kg/m² viva); vigas IPE 200–240 ref. diseñadas con límite de flecha L/480 para evitar fisuras en el bloque." },
        { label: "Pórticos rígidos (sin diagonales)", text: "Resistencia sísmica por conexiones rígidas a momento en E–O y N–S; modelar los 3 pisos en ETABS/SAP2000 (deriva ≤ 2% NEC)." },
        { label: "Anclaje de paredes de bloque", text: "Amarrar/confinar paredes de bloque 9 cm a los pilares metálicos con junta/anclaje sísmico para evitar desprendimiento y efecto «columna corta» junto a ventanas." },
        { label: "Alineación borde Oeste", text: "Alineadas M1' (y = 1.575), M1b (y = 4.65), M2 (y = 6.305) y M3' (y = 10.505) a plomo sobre los ejes de P1; huella 7.22 × 11.00 m con retiro aéreo Oeste de 0.81 m." },
      ],
    },
    {
      title: "Alturas y escalera",
      tone: "neutral",
      items: [
        { label: "Alturas P2 (obra)", text: "NPT +3.20 m · altura libre 2.75 m bajo tumbado gypsum · entrepiso ~0.40 m → piso-piso P2→P3 = 3.15 m." },
        { label: "Escalera doble abanico", text: "Caja 2.82×3.09 m, ancho 0.95 m, 18C×17.50 cm, Blondel 60.0–62.5 cm. Abanicos rel. P2: NE +1.40→+1.75 m y SE +2.63→+2.98 m." },
        { label: "Llegada y mobiliario", text: "Llegada limpia al Oeste en x = 6.99 directo al Estar (4.00 m²); sillón queda al Norte (y = 7.42..8.24) sin estorbar desembarque Sur." },
      ],
    },
    {
      title: "Instalaciones y confort acústico",
      tone: "ok",
      items: [
        { label: "Aislamiento Gym (P3→P2)", text: "Colocar lana mineral acústica sobre el tumbado gypsum de P2 para amortiguar impacto y ruido del piso steel deck superior." },
        { label: "Baño principal (en suite)", text: "Sin fachada exterior: prever ducto de ventilación o extractor mecánico hacia cubierta sin perforar vigas principales." },
        { label: "Baño compartido (lineal)", text: "2.79×1.45 m con pared húmeda única Sur: desagüe 4\" del inodoro en x ≥ 2.30 m para librar Viga C4–C7 (x = 2.055)." },
      ],
    },
  ],
};
