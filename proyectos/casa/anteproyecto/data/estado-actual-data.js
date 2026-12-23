/**
 * Fuente única de datos del levantamiento real (1.ª planta existente).
 * Geometría real confirmada (2026-12-23):
 *   - Cerramiento Oeste recto al ras de la acera municipal (x = 0.00 → 0.09).
 *   - Patio lateral Oeste recto y parejo: 1.92 m libres (x = 0.09 → 2.01).
 *   - Franja OESTE (x = 2.10 → 5.03): Cuarto NO + Cocina + Baño/Pasillo + Hab. trasera SO.
 *   - Franja ESTE (x = 5.12 → 7.94): Sala + Hab. trasera SE; muro exterior Este en x = 7.94 → 8.03.
 *   - Muros de 0.09 m (9 cm); ancho físico ocupado = 8.03 m (~95.2 m²).
 *   - Sombra opcional del registro oficial (catastro): 8.50 × 12.00 m (100.87 m²) anclada
 *     a la misma vereda Oeste recta, mostrando la brecha de +0.47 m hacia el Este (Solar #11).
 */
window.CasaPlan = window.CasaPlan || {};
window.CasaPlan.ESTADO_ACTUAL_DATA = {
  meta: {
    titulo: "Estado actual — 1.ª planta (levantamiento 2026-12-23)",
    codigoPredial: "048-5153-010-0-0-0-1",
    areaCatastralM2: 100.87,
    areaOcupadaRealM2: 95.2,
    areaTechadaAproxM2: 55.7,
    alturaLibreM: 2.50,
    espesorMuroM: 0.09,
  },

  // Polígono real ocupado hoy (8.03 × 12.00 m, borde Oeste recto con acera y esquina NO en semicurva r = 1.50 m)
  lot: {
    widthM: 8.50,          // Caja total del plano (incluye franja oficial hasta 8.50 m)
    actualWidthM: 8.03,    // Ancho físico medido hoy (O–E)
    heightM: 12.00,
    nwCurveRadiusM: 1.50,  // Esquina NO físicamente en semicurva
    points: [
      { x: 1.50, y: 0.00 },   // Inicio frente Norte tras semicurva NO
      { x: 8.03, y: 0.00 },   // Esquina NE física actual
      { x: 8.03, y: 12.00 },  // Esquina SE física actual
      { x: 0.00, y: 12.00 },  // Esquina SO (vereda Oeste recta)
      { x: 0.00, y: 1.50 },   // Inicio semicurva NO (10.50 m rectos al Sur)
    ],
    labels: [
      { text: "NORTE — Calle Vehicular (9.12 m catastro)", x: 4.25, y: -0.95, anchor: "middle", rotate: 0, kind: "street" },
      { text: "ESTE — Solar #11 · Sin vecino (12.00 m)", x: 9.65, y: 6.00, anchor: "middle", rotate: 90, kind: "neighbor" },
      { text: "SUR — Solar #9 (8.50 m catastro)", x: 4.25, y: 12.92, anchor: "middle", rotate: 0, kind: "neighbor" },
      { text: "OESTE — Calle Vehicular · Acera (10.50 m)", x: -0.92, y: 6.75, anchor: "middle", rotate: -90, kind: "street" },
    ],
    chamferLabel: { text: "Semicurva NO", x: 0.44, y: 0.44 },
    patioLabels: [
      { text: "Patio lateral Oeste", sub: "1.92 m libres · recto", x: 0.92, y: 6.20, rotate: -90 },
      { text: "Patio / retiro Sur (1.50 m)", sub: "Conecta en L con patio Oeste", x: 4.10, y: 11.28, rotate: 0 },
    ],
  },

  // Huella construida para la sombra arquitectónica de la casa
  houseFootprint: [
    { x: 2.01, y: 1.00 },
    { x: 5.12, y: 1.00 },
    { x: 5.12, y: 1.53 },
    { x: 8.03, y: 1.53 },
    { x: 8.03, y: 10.55 },
    { x: 2.01, y: 10.55 },
  ],

  // Sombra superpuesta conmutable del registro oficial (catastro: 8.50 × 12.00 m con chaflán NO 1.50 × 1.50 m = 100.87 m²)
  // Anclada a la misma vereda Oeste recta (x = 0.00): sobresale +0.47 m hacia el Este (Solar #11).
  officialCadastre: {
    id: "cadastre-official",
    name: "Registro oficial (Catastro / Plano No. 67)",
    badge: "Catastro · 100.87 m²",
    dimensions: "8.50 × 12.00 m · Brecha Este +0.47 m (~5.6 m²)",
    areaM2: "100.87",
    note: "Matrícula 484833 · Plano Urbanístico No. 67 (08-jul-2015) · Norma #13159. Anclado a la vereda Oeste recta (x = 0.00): Norte 9.12 m (7.00 recto + 2.12 chaflán), Oeste 10.50 m, Este 12.00 m, Sur 8.50 m. Sobresale ~47 cm al Este (hacia Solar #11) respecto a los 8.03 m medidos hoy.",
    points: [
      { x: 1.50, y: 0.00 },   // Fin chaflán NO (7.00 m rectos hasta NE en x = 8.50)
      { x: 8.50, y: 0.00 },   // Esquina NE oficial (+0.47 m al Este)
      { x: 8.50, y: 12.00 },  // Esquina SE oficial (+0.47 m al Este)
      { x: 0.00, y: 12.00 },  // Esquina SO oficial (vereda Oeste recta)
      { x: 0.00, y: 1.50 },   // Inicio chaflán Oeste (10.50 m rectos al Sur)
    ],
    eastGap: {
      x: 8.03, y: 0.00, w: 0.47, h: 12.00,
      label: "+0.47 m · Brecha Este (~5.6 m²)",
    },
    edgeLabels: [
      { text: "7.00 m", x: 5.00, y: 0.22, rotate: 0 },
      { text: "2.12 m", x: 0.90, y: 0.92, rotate: -45 },
      { text: "10.50 m", x: 0.28, y: 6.75, rotate: -90 },
      { text: "8.50 m", x: 4.25, y: 11.82, rotate: 0 },
    ],
    badgePos: { x: 1.05, y: 1.85 },
  },

  // Ambientes interiores y áreas libres (en metros, con muros de 0.09 m)
  rooms: [
    {
      id: "zaguan-no",
      name: "Zaguán / volado N",
      x: 2.01, y: 0.00, w: 3.11, h: 1.00,
      fill: "#eaf2e0",
      areaLabel: "retiro 1.00 m",
      note: "Volado/zaguán frontal sobre la franja del cuarto NO (sobresale ~0.53 m respecto a la sala).",
      exterior: true,
    },
    {
      id: "retiro-sala",
      name: "Retiro frente sala",
      x: 5.12, y: 0.00, w: 2.91, h: 1.53,
      fill: "#eaf2e0",
      areaLabel: "retiro 1.50 m",
      note: "Retiro frontal frente a puerta y ventana de la sala (~1.50 m confirmados).",
      exterior: true,
    },
    {
      id: "cuarto-no",
      name: "Cuarto NO",
      x: 2.10, y: 1.09, w: 2.93, h: 2.38,
      fill: "#f8fafc",
      note: "Junto a la sala, hacia el patio Oeste; sobresale al Norte. Sin descontar pilares visibles (C1, C2).",
    },
    {
      id: "sala",
      name: "Sala",
      x: 5.12, y: 1.62, w: 2.82, h: 5.95,
      fill: "#ffffff",
      note: "Franja Este (hacia Solar #11). Fachada Norte con puerta y ventana.",
    },
    {
      id: "cocina",
      name: "Cocina",
      x: 2.10, y: 3.56, w: 2.93, h: 2.70,
      fill: "#fffaf0",
      note: "Lado Oeste (cerca de tubería principal de agua). Fregadero en pared Sur; tablero eléctrico en pared Este.",
      labelOffsetY: -0.18,
    },
    {
      id: "bano",
      name: "Baño",
      x: 2.10, y: 6.35, w: 1.90, h: 1.22,
      fill: "#e6f4fe",
      note: "Al Oeste (confirmado). En pared Sur (izq → der): lavamanos de pedestal, inodoro y ducha con bordillo.",
      labelOffsetY: -0.34,
      inlineArea: true,
    },
    {
      id: "pasillo",
      name: "Pasillo",
      x: 4.09, y: 6.35, w: 0.94, h: 1.22,
      fill: "#f1f5f9",
      note: "Paso al Este del baño (~0.94 m libres descontando muro de 0.09 m) hacia la habitación trasera SO.",
      compact: true,
    },
    {
      id: "hab-so",
      name: "Hab. trasera SO",
      x: 2.10, y: 7.66, w: 2.93, h: 2.80,
      fill: "#f8fafc",
      note: "Detrás del baño; acceso por el pasillo lateral.",
    },
    {
      id: "hab-se",
      name: "Hab. trasera SE",
      x: 5.12, y: 7.66, w: 2.82, h: 2.80,
      fill: "#f8fafc",
      note: "Detrás de la sala, pegada al muro Este actual.",
    },
  ],

  // Muros (estructura existente hormigón/bloque, 0.09 m)
  walls: [
    // Cerramiento Oeste recto al ras de la acera municipal (deja 1.92 m libres hasta la casa)
    { x: 0.00, y: 1.50, w: 0.09, h: 10.50 },
    // Perímetro Este actual (x = 7.94 → 8.03)
    { x: 7.94, y: 1.53, w: 0.09, h: 9.02 },
    // Perímetro Norte casa
    { x: 2.01, y: 1.00, w: 3.11, h: 0.09 },
    { x: 5.03, y: 1.53, w: 3.00, h: 0.09 },
    // Perímetro Oeste casa (hacia patio lateral Oeste)
    { x: 2.01, y: 1.00, w: 0.09, h: 9.55 },
    // Perímetro Sur casa
    { x: 2.01, y: 10.46, w: 6.02, h: 0.09 },
    // Muro central N-S (divide franja Oeste de Sala/Hab SE)
    { x: 5.03, y: 1.00, w: 0.09, h: 9.55 },
    // Divisiones transversales franja Oeste
    { x: 2.01, y: 3.47, w: 3.11, h: 0.09 },
    { x: 2.01, y: 6.26, w: 3.11, h: 0.09 },
    { x: 2.01, y: 7.57, w: 3.11, h: 0.09 },
    // División transversal franja Este (Sala / Hab SE)
    { x: 5.03, y: 7.57, w: 3.00, h: 0.09 },
    // División Baño / Pasillo
    { x: 4.00, y: 6.26, w: 0.09, h: 1.40 },
  ],

  // Columnas / pilares visibles en el levantamiento
  columns: [
    {
      id: "col-c1",
      shortLabel: "C1",
      x: 2.055, y: 1.575,
      label: "Pilar C1 (muro Oeste cuarto NO)",
      note: "Columna en muro Oeste del cuarto NO, alineada con C2 y la fachada de la sala (~3.02 m entre ejes al Oeste de C2).",
    },
    {
      id: "col-c2",
      shortLabel: "C2",
      x: 5.075, y: 1.575,
      label: "Pilar C2 (alineado con fachada de sala)",
      note: "Columna visible en el quiebre entre cuarto NO y muro frontal de la sala.",
    },
    {
      id: "col-c3",
      shortLabel: "C3",
      x: 7.985, y: 1.575,
      label: "Pilar C3 (esquina del retiro / muro Este sala)",
      note: "Columna en la esquina NE de la sala (esquina del retiro frontal), alineada con C2 (~2.91 m entre ejes al Este de C2).",
    },
    {
      id: "col-c4",
      shortLabel: "C4",
      x: 2.055, y: 6.305,
      label: "Pilar C4 (muro Oeste / esquina NO del baño)",
      note: "Columna en el muro Oeste, alineada con el muro Norte del baño (y = 6.305 m) y con C1/C7.",
    },
    {
      id: "col-c5",
      shortLabel: "C5",
      x: 5.075, y: 6.305,
      label: "Pilar C5 (eje central / esquina NE pasillo)",
      note: "Columna en el muro central N-S, alineada con el muro Norte de baño/pasillo (y = 6.305 m) y con C2/C8.",
    },
    {
      id: "col-c6",
      shortLabel: "C6",
      x: 7.985, y: 6.305,
      label: "Pilar C6 (muro Este / sala)",
      note: "Columna en el muro Este de la sala, alineada con C4 y C5 (y = 6.305 m) y con C3/C9.",
    },
    {
      id: "col-c7",
      shortLabel: "C7",
      x: 2.055, y: 10.505,
      label: "Pilar C7 (esquina SO de la casa)",
      note: "Columna en la esquina SO (hab. trasera SO), alineada con el muro Sur (y = 10.505 m) y con C1/C4.",
    },
    {
      id: "col-c8",
      shortLabel: "C8",
      x: 5.075, y: 10.505,
      label: "Pilar C8 (eje central / muro Sur)",
      note: "Columna en el encuentro del muro central N-S con el muro Sur (y = 10.505 m), alineada con C2/C5.",
    },
    {
      id: "col-c9",
      shortLabel: "C9",
      x: 7.985, y: 10.505,
      label: "Pilar C9 (esquina SE de la casa)",
      note: "Columna en la esquina SE (hab. trasera SE), alineada con el muro Sur (y = 10.505 m) y con C3/C6.",
    },
  ],

  // Puntos sanitarios y agua
  sanitary: [
    {
      id: "san-fregadero",
      type: "sink",
      x: 2.80, y: 5.90, w: 0.72, h: 0.34,
      label: "Fregadero de cocina",
      note: "Ubicado en pared Sur de la cocina con desagüe bajo mesón (diagonal a refrigeradora).",
    },
    {
      id: "san-lavamanos",
      type: "basin",
      x: 2.19, y: 7.21, w: 0.42, h: 0.32,
      label: "Lavamanos de pedestal",
      note: "Pared Sur del baño, extremo izquierdo (Oeste).",
    },
    {
      id: "san-inodoro",
      type: "toilet",
      x: 2.71, y: 7.09, w: 0.38, h: 0.46,
      label: "Inodoro",
      note: "Pared Sur del baño, posición central entre lavamanos y ducha.",
    },
    {
      id: "san-ducha",
      type: "shower",
      x: 3.19, y: 6.97, w: 0.76, h: 0.58,
      label: "Ducha con bordillo",
      note: "Pared Sur del baño, extremo derecho (hacia el pasillo).",
    },
    {
      id: "san-agua",
      type: "box",
      x: 1.58, y: -0.15,
      label: "Caja / medidor de agua potable",
      note: "Ubicada afuera al Norte del límite del terreno (junto a esquina del retiro); sin llave de paso interior.",
    },
    {
      id: "san-tuberia",
      type: "pipe",
      points: [[1.58, -0.15], [1.58, 7.61], [2.01, 7.61]],
      label: "Tubería principal de agua",
      note: "Recorrido subterráneo bajo el patio lateral Oeste; ingresa por la pared Sur del baño (~7.61 m).",
    },
    {
      id: "san-reg1",
      type: "manhole",
      x: 1.15, y: -0.15,
      label: "Caja de registro sanitaria 1",
      note: "Tapa circular exterior en la vereda Norte, junto a la caja de agua.",
    },
    {
      id: "san-reg2",
      type: "manhole",
      x: 0.08, y: 0.15,
      label: "Caja de registro sanitaria 2",
      note: "Tapa circular exterior fuera de la semicurva NO.",
    },
    {
      id: "san-reg-patio1",
      type: "manhole-square",
      x: 1.45, y: 7.35,
      label: "Caja de registro en patio (junto a baño)",
      note: "Tapa cuadrada en el patio lateral Oeste, junto a la esquina SO del baño.",
    },
    {
      id: "san-reg-patio2",
      type: "manhole-square",
      x: 1.50, y: 10.90,
      label: "Caja de registro en patio (zona Sur)",
      note: "Tapa cuadrada en el patio Oeste cerca del retiro Sur; recibe aguas del lavadero y rejilla del patio.",
    },
    {
      id: "san-lavadero",
      type: "laundry",
      x: 0.12, y: 11.15, w: 0.90, h: 0.78,
      label: "Lavadero exterior (esquina SO)",
      note: "Lavadero ubicado en la esquina Suroeste del patio, pegado al cerramiento Oeste y retiro Sur.",
    },
    {
      id: "san-rejilla-sur",
      type: "patio-drain",
      x: 3.90, y: 11.25,
      label: "Rejilla de desagüe del patio Sur",
      note: "Sumidero / rejilla de piso en el retiro Sur para drenaje del patio.",
    },
  ],

  // Puntos eléctricos y medidores
  electric: [
    {
      id: "elec-tablero",
      type: "panel",
      x: 4.85, y: 4.80, w: 0.16, h: 0.42,
      label: "Tablero de breakers",
      note: "Empotrado en pared Este de la cocina, sobre mesón/mueble.",
    },
    {
      id: "elec-medidor",
      type: "meter",
      x: 0.00, y: 1.55,
      label: "Medidor de luz",
      note: "En cerramiento recto del lado Oeste (X 0.00 m · Y 1.55 m), justo al inicio tras la semicurva NO.",
    },
  ],

  // Objetos exteriores de contexto (no se ocultan con capa Estructura)
  exteriorObjects: [
    {
      id: "ext-poste",
      type: "pole",
      x: 0.85, y: -1.50,
      label: "Poste exterior (calle)",
      note: "Poste en vía pública a 1.50 m del borde Norte del predio; condiciona el ingreso sesgado de la cochera.",
    },
  ],

  // Cotas interiores y exteriores (axis: "v" vertical | "h" horizontal)
  dimensions: [
    // Cadena vertical izquierda (franja Oeste — en patio lateral, x = 1.76)
    { axis: "v", x: 1.76, y1: 0.00, y2: 1.00, text: "1.00", side: "left" },
    { axis: "v", x: 1.76, y1: 1.09, y2: 3.47, text: "2.38", side: "left" },
    { axis: "v", x: 1.76, y1: 3.56, y2: 6.26, text: "2.70", side: "left" },
    { axis: "v", x: 1.76, y1: 6.35, y2: 7.57, text: "1.22", side: "left" },
    { axis: "v", x: 1.76, y1: 7.66, y2: 10.46, text: "2.80", side: "left" },
    { axis: "v", x: 1.76, y1: 10.55, y2: 12.00, text: "1.50*", side: "left" },

    // Cadena vertical derecha (fuera del límite oficial 8.50 m, en x = 8.88)
    { axis: "v", x: 8.88, y1: 0.00, y2: 1.53, text: "1.50", side: "right" },
    { axis: "v", x: 8.88, y1: 1.62, y2: 7.57, text: "5.95", side: "right" },
    { axis: "v", x: 8.88, y1: 7.66, y2: 10.46, text: "2.80", side: "right" },
    { axis: "v", x: 8.88, y1: 10.55, y2: 12.00, text: "1.50*", side: "right" },

    // Cadena horizontal superior (anchos reales libres E–O, sobre línea Norte y = -0.32)
    { axis: "h", y: -0.32, x1: 0.09, x2: 2.01, text: "1.92", side: "top" },
    { axis: "h", y: -0.32, x1: 2.10, x2: 5.03, text: "2.93", side: "top" },
    { axis: "h", y: -0.32, x1: 5.12, x2: 7.94, text: "2.82", side: "top" },

    // Ancho útil patio Oeste hacia el fondo (y = 9.95, recto y parejo)
    { axis: "h", y: 9.95, x1: 0.09, x2: 2.01, text: "1.92", side: "top" },

    // Subdivisión Baño / Pasillo (horizontal en borde superior de Hab. SO, y = 7.86)
    { axis: "h", y: 7.86, x1: 2.10, x2: 4.00, text: "1.90", side: "bottom" },
    { axis: "h", y: 7.86, x1: 4.09, x2: 5.03, text: "0.94", side: "bottom" },

    // Ancho físico total ocupado actual (abajo, y = 12.34)
    { axis: "h", y: 12.34, x1: 0.00, x2: 8.03, text: "8.03 m (ocupado actual)", side: "bottom" },
  ],

  notes: [
    "Patio Oeste recto con la vereda municipal: 1.92 m libres parejos; muros confirmados de 0.09 m.",
    "Ancho físico actual = 8.03 m (~95.2 m² ocupados) vs 8.50 m oficiales (100.87 m²).",
    "Activa «Sombra catastro» para ver el polígono oficial (Plano No. 67) y la brecha de +0.47 m hacia el Este (Solar #11).",
    "Pendiente: medir muro Sur por fuera de esquina a esquina y confirmar linderos con replanteo topográfico.",
    "* El patio trasero de ~1.50 m se une en L con el patio lateral Oeste (tolerancia de cinta ±1–2 cm).",
  ],
};
