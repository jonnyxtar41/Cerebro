/**
 * Prototipo Propuesto — 1.ª Planta (adaptado al terreno real 8.03 × 12.00 m).
 * Mantiene la lógica de Planner 5D (cochera con portón en L + acceso sesgado por poste,
 * sala amplia, comedor, cocina abierta con barra, escalera en L, baño social bajo escalera
 * y dormitorio trasero SE) sobre la geometría real confirmada el 2026-12-23.
 *
 * Escalera en L (eje idéntico en las 3 plantas):
 *   - Tramo O→E: x = 5.12 → 6.95, y = 6.26 → 7.20
 *   - Descanso:  x = 6.95 → 7.94, y = 6.26 → 7.20
 *   - Tramo N→S: x = 6.95 → 7.94, y = 7.20 → 9.35
 */
window.CasaPlan = window.CasaPlan || {};
window.CasaPlan.PROTOTIPO_P1_DATA = {
  id: "p1",
  shortLabel: "1.ª Planta",
  badge: "Prototipo · P1",
  subtitle: "Cochera en L (2.75 m libres) · Sala · Comedor · Cocina con barra · Baño bajo escalera · Dormitorio SE",

  meta: {
    titulo: "Prototipo Propuesto — 1.ª Planta",
    codigoPredial: "048-5153-010-0-0-0-1",
    areaCatastralM2: 100.87,
    areaOcupadaRealM2: 95.2,
    areaConstruidaM2: 60.8,
    alturaLibreM: 2.50,
    espesorMuroM: 0.09,
    sistemaEstructural: "Hormigón existente + transición metálica",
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
    chamferLabel: { text: "Chaflán / Semicurva NO", x: 0.48, y: 0.48 },
    patioLabels: [
      { text: "Patio lateral Oeste", sub: "Acceso peatonal / mascotas", x: 1.05, y: 8.80, rotate: -90 },
      { text: "Patio / lavandería Sur (1.45 m)", sub: "Conecta en L con patio Oeste", x: 4.65, y: 11.28, rotate: 0 },
    ],
  },

  houseFootprint: [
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
    note: "Matrícula 484833 · Plano Urbanístico No. 67 (08-jul-2015). Anclado a la vereda Oeste recta (x = 0.00): sobresale ~47 cm hacia el Este (Solar #11) respecto a los 8.03 m ocupados hoy.",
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
      { text: "2.12 m", x: 0.90, y: 0.92, rotate: -45 },
      { text: "10.50 m", x: 0.28, y: 6.75, rotate: -90 },
      { text: "8.50 m", x: 4.25, y: 11.82, rotate: 0 },
    ],
    badgePos: { x: 1.05, y: 1.85 },
  },

  rooms: [
    {
      id: "p1-cochera",
      name: "Cochera (L)",
      x: 0.09, y: 0.00, w: 2.75, h: 5.85,
      points: [
        { x: 1.50, y: 0.00 },
        { x: 2.84, y: 0.00 },
        { x: 2.84, y: 5.85 },
        { x: 0.09, y: 5.85 },
        { x: 0.09, y: 1.50 },
      ],
      fill: "#f1f5f9",
      zone: "exterior",
      exterior: true,
      areaOverride: 15.10,
      labelPos: { x: 1.45, y: 0.65 },
      areaLabel: "2.75 m libres",
      note: "Recorta ~0.83 m al antiguo Cuarto NO para ganar 2.75 m libres de ancho. Ingreso sesgado por chaflán NO con portón en L abriendo hacia afuera para esquivar el poste exterior.",
    },
    {
      id: "p1-zaguan",
      name: "Zaguán / retiro N",
      x: 2.84, y: 0.00, w: 5.19, h: 1.53,
      points: [
        { x: 2.84, y: 0.00 },
        { x: 8.03, y: 0.00 },
        { x: 8.03, y: 1.53 },
        { x: 5.12, y: 1.53 },
        { x: 5.12, y: 1.00 },
        { x: 2.84, y: 1.00 },
      ],
      fill: "#eaf2e0",
      exterior: true,
      areaOverride: 6.73,
      labelPos: { x: 5.75, y: 0.72 },
      areaLabel: "retiro 1.00–1.53 m",
      note: "Retiro frontal cubierto por voladizo de 2.ª planta. Mantiene escalonamiento real de fachada (1.00 m frente a eje O, 1.53 m frente a sala Este).",
    },
    {
      id: "p1-sala",
      name: "Sala",
      x: 2.93, y: 1.09, w: 5.01, h: 5.08,
      points: [
        { x: 2.93, y: 1.09 },
        { x: 5.03, y: 1.09 },
        { x: 5.03, y: 1.62 },
        { x: 7.94, y: 1.62 },
        { x: 7.94, y: 6.17 },
        { x: 2.93, y: 6.17 },
      ],
      fill: "#fff8eb",
      areaOverride: 23.91,
      labelPos: { x: 5.42, y: 3.70 },
      note: "Sala integrada en L aprovechando el espacio remanente del antiguo cuarto NO. Ingreso principal desde cochera/zaguán por muro Oeste; amplia ventana al Norte.",
    },
    {
      id: "p1-comedor",
      name: "Comedor",
      x: 2.10, y: 5.94, w: 2.93, h: 1.62,
      fill: "#fef3c7",
      labelOffsetY: 0.28,
      note: "Recupera la línea de muro existente (x = 2.01 → 2.10) para dar comodidad a mesa de 4 puestos y comunicación directa con sala y barra de cocina.",
    },
    {
      id: "p1-cocina",
      name: "Cocina",
      x: 2.45, y: 7.56, w: 2.58, h: 2.90,
      fill: "#ffedd5",
      labelPos: { x: 3.82, y: 9.05 },
      note: "Cocina abierta con barra desayunadora y 2 bancos hacia el comedor. Se retrae ~0.35 m respecto al comedor para mejorar ventilación e ingreso lateral desde el patio.",
    },
    {
      id: "p1-vestibulo-bano",
      name: "Hall escalera",
      x: 5.12, y: 7.20, w: 0.74, h: 1.15,
      fill: "#f1f5f9",
      compact: true,
      note: "Circulación bajo el arranque del descanso hacia el baño social y el dormitorio trasero SE.",
    },
    {
      id: "p1-bano-social",
      name: "Baño social",
      x: 5.95, y: 7.29, w: 0.91, h: 1.06,
      fill: "#e0f2fe",
      compact: true,
      labelPos: { x: 6.40, y: 7.72 },
      note: "Baño social ubicado bajo la escalera en L. Incluye inodoro y lavamanos bajo el tramo ascendente (confirmado en notas del prototipo).",
    },
    {
      id: "p1-dormitorio-se",
      name: "Dormitorio 1",
      x: 5.12, y: 8.44, w: 2.82, h: 2.02,
      fill: "#e0e7ff",
      labelPos: { x: 6.28, y: 9.35 },
      note: "Dormitorio en 1.ª planta (esquina SE). El extremo final de la escalera en L proyecta parcialmente sobre su borde NE — verificar altura libre ≥ 2.05 m en planos estructurales.",
    },
  ],

  // Escalera en L alineada en las 3 plantas
  stairs: {
    id: "p1-escalera",
    name: "Escalera en L (sube a 2.ª pl.)",
    mode: "up",
    x: 5.12, y: 6.26,
    note: "Ingreso por el Oeste → avanza al Este (7 peldaños) → descanso en esquina NE → gira 90° al Sur (8 peldaños) subiendo pegada al muro Este.",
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
    label: { x: 6.02, y: 6.50, text: "SUBE →" },
  },

  // Muros (kind: "existing" | "new")
  walls: [
    // Cerramiento Oeste (desde fin portón hasta esquina SO)
    { x: 0.00, y: 4.55, w: 0.09, h: 7.45, kind: "existing" },
    // Muro Este medianero
    { x: 7.94, y: 1.53, w: 0.09, h: 9.02, kind: "existing" },
    // Muro Norte casa (existente frente sala/cuarto NO)
    { x: 2.84, y: 1.00, w: 2.28, h: 0.09, kind: "existing" },
    { x: 5.03, y: 1.00, w: 0.09, h: 0.53, kind: "existing" },
    { x: 5.03, y: 1.53, w: 3.00, h: 0.09, kind: "existing" },
    // Muro Oeste sala (recorte para cochera de 2.75 m libres)
    { x: 2.84, y: 1.00, w: 0.09, h: 4.85, kind: "new" },
    // Quiebre cochera → comedor
    { x: 2.01, y: 5.85, w: 0.92, h: 0.09, kind: "new" },
    // Muro Oeste comedor (existente)
    { x: 2.01, y: 5.85, w: 0.09, h: 1.80, kind: "existing" },
    // Quiebre comedor → cocina
    { x: 2.01, y: 7.56, w: 0.44, h: 0.09, kind: "new" },
    // Muro Oeste cocina (retraído)
    { x: 2.36, y: 7.56, w: 0.09, h: 2.99, kind: "new" },
    // Muro Sur casa
    { x: 2.36, y: 10.46, w: 5.67, h: 0.09, kind: "existing" },
    // Muro divisor Sala / Escalera (deja paso abierto al comedor en x=2.93..5.03)
    { x: 5.03, y: 6.17, w: 3.00, h: 0.09, kind: "new" },
    // Muro central N-S (solo tramo bajo escalera / dormitorio)
    { x: 5.03, y: 7.20, w: 0.09, h: 3.35, kind: "existing" },
    // Muros baño social (bajo escalera)
    { x: 5.86, y: 7.20, w: 0.09, h: 1.24, kind: "new" },
    { x: 6.86, y: 7.20, w: 0.09, h: 1.24, kind: "new" },
    { x: 5.86, y: 7.20, w: 1.09, h: 0.09, kind: "new" },
    // Muro Norte Dormitorio SE
    { x: 5.03, y: 8.35, w: 1.92, h: 0.09, kind: "new" },
    { x: 6.95, y: 8.35, w: 1.08, h: 0.09, kind: "new" },
    // Tabique bajo/murete barra cocina
    { x: 4.10, y: 8.05, w: 0.93, h: 0.09, kind: "new" },
  ],

  // Puertas, ventanas y portón en L
  openings: [
    // Portón en L de la cochera (chaflán NO + tramo Oeste abriendo hacia afuera)
    {
      id: "p1-porton-l",
      type: "l-gate",
      label: "Portón de garaje en L",
      note: "Cubre el chaflán NO y el tramo Oeste (hasta y = 4.55 m). Abre hacia afuera para permitir giro sesgado evitando el poste exterior.",
      p1: { x: 1.50, y: 0.00 },
      p2: { x: 0.00, y: 1.50 },
      p3: { x: 0.00, y: 4.55 },
      swingOuter: [
        { x: 0.55, y: -0.95 },
        { x: -0.82, y: 0.85 },
      ],
    },
    // Puerta peatonal cochera → patio Oeste
    { type: "door", x: 0.09, y: 5.85, width: 0.90, orient: "h", swing: "sw", label: "Puerta paso patio" },
    // Puerta principal sala (desde cochera/zaguán)
    { type: "door", x: 2.88, y: 1.65, width: 0.92, orient: "v", swing: "se", label: "Puerta principal" },
    // Ventana sala hacia Norte
    { type: "window", x: 5.75, y: 1.53, width: 1.65, orient: "h" },
    // Ventana sala hacia cochera (reubicada al Norte para librar pilar aprobado C1b en y = 4.65)
    { type: "window", x: 2.84, y: 3.15, width: 1.35, orient: "v" },
    // Ventana comedor hacia patio
    { type: "window", x: 2.01, y: 6.25, width: 1.00, orient: "v" },
    // Puerta cocina hacia patio Oeste
    { type: "door", x: 2.40, y: 7.75, width: 0.82, orient: "v", swing: "sw", label: "Puerta patio cocina" },
    // Puerta baño social
    { type: "door", x: 5.90, y: 7.45, width: 0.65, orient: "v", swing: "se" },
    // Puerta dormitorio SE
    { type: "door", x: 5.20, y: 8.40, width: 0.80, orient: "h", swing: "se" },
    // Ventana dormitorio SE al patio Sur
    { type: "window", x: 6.00, y: 10.46, width: 1.25, orient: "h" },
  ],

  // Columnas estructurales (status: "existing" | "relocate" | "new")
  columns: [
    {
      id: "p1-c1",
      shortLabel: "C1*",
      x: 2.055, y: 1.575,
      status: "relocate",
      label: "Pilar C1 — REUBICAR / Viga transferencia",
      note: "Cae dentro de la cochera proyectada (2.75 m libres). Requiere demoler/reubicar hacia x = 2.885 m y colocar viga de transferencia para soportar la 2.ª planta.",
    },
    {
      id: "p1-c1n",
      shortLabel: "C1'",
      x: 2.885, y: 1.575,
      status: "new",
      label: "Nueva columna C1' (muro Oeste sala)",
      note: "Propuesta de apoyo estructural alineada con el nuevo muro de la sala y borde de cochera.",
    },
    {
      id: "p1-po0",
      shortLabel: "P-O0",
      x: 0.12, y: 1.575,
      status: "new",
      label: "Pilar P-O0 (quiebre chaflán NO — eje Y1)",
      note: "Aprobado dentro del lindero (cara exterior al ras de la vereda Oeste, x = 0.00) y alineado con C1'–C2–C3 (y = 1.575). Elimina el doble voladizo sobre la cochera, cierra el 4.º pórtico transversal Y1 y sirve de poste firme para colgar la hoja del portón.",
    },
    {
      id: "p1-po1",
      shortLabel: "P-O1",
      x: 0.12, y: 4.65,
      status: "new",
      label: "Pilar P-O1 (cerramiento calle Oeste)",
      note: "Aprobado en cerramiento calle Oeste, justo al terminar el portón en L (y = 4.55 m). Reduce el voladizo NO de 2 pisos y rigidiza el marco del portón.",
    },
    {
      id: "p1-po2",
      shortLabel: "P-O2",
      x: 0.12, y: 6.305,
      status: "new",
      label: "Pilar P-O2 (eje Y2 en cerramiento O)",
      note: "Aprobado en cerramiento calle Oeste, alineado con el eje Y2 (C4–C5–C6) para formar pórtico sísmico continuo E–O.",
    },
    {
      id: "p1-po3",
      shortLabel: "P-O3",
      x: 0.12, y: 10.505,
      status: "new",
      label: "Pilar P-O3 (eje Y3 en cerramiento O)",
      note: "Aprobado en cerramiento calle Oeste, alineado con el eje Y3 (C7–C8–C9, al Norte del lavadero SO) para el pórtico trasero E–O.",
    },
    {
      id: "p1-c1b",
      shortLabel: "C1b",
      x: 2.885, y: 4.65,
      status: "new",
      label: "Pilar C1b (muro Oeste sala)",
      note: "Aprobado en el nuevo muro Oeste de la sala (pareja E–O de P-O1). Recibe la viga puente sobre la cochera sin invadir el centro de la sala.",
    },
    {
      id: "p1-c3b",
      shortLabel: "C3b",
      x: 7.985, y: 4.65,
      status: "new",
      label: "Pilar C3b (muro Este sala)",
      note: "Aprobado en el muro medianero Este (Solar #11), alineado en y = 4.65 m con P-O1 y C1b. Permite viga continua E–O sobre la sala (5.10 m libres) y rigidiza bajo el baño principal de P2.",
    },
    {
      id: "p1-c2",
      shortLabel: "C2",
      x: 5.075, y: 1.575,
      status: "existing",
      label: "Pilar C2 (existente — eje central N)",
      note: "Se conserva alineado con el eje central y soporta transición metálica hacia 2.ª planta.",
    },
    {
      id: "p1-c3",
      shortLabel: "C3",
      x: 7.985, y: 1.575,
      status: "existing",
      label: "Pilar C3 (existente — NE sala)",
      note: "Se conserva en esquina NE de la sala.",
    },
    {
      id: "p1-c4",
      shortLabel: "C4",
      x: 2.055, y: 6.305,
      status: "existing",
      label: "Pilar C4 (existente — muro O comedor)",
      note: "Se conserva en la esquina NO del comedor.",
    },
    {
      id: "p1-c5",
      shortLabel: "C5",
      x: 5.075, y: 6.305,
      status: "existing",
      label: "Pilar C5 (existente — eje central / escalera)",
      note: "Eje clave de soporte en el arranque de la escalera en L.",
    },
    {
      id: "p1-c6",
      shortLabel: "C6",
      x: 7.985, y: 6.305,
      status: "existing",
      label: "Pilar C6 (existente — muro E escalera)",
      note: "Se conserva pegado al descanso de la escalera en L.",
    },
    {
      id: "p1-c7",
      shortLabel: "C7",
      x: 2.055, y: 10.505,
      status: "existing",
      label: "Pilar C7 (existente — SO cocina)",
      note: "Referencia de eje existente; si la cocina se retrae a x=2.45, evaluar viga de borde o conservar muro/pilar exterior.",
    },
    {
      id: "p1-c8",
      shortLabel: "C8",
      x: 5.075, y: 10.505,
      status: "existing",
      label: "Pilar C8 (existente — eje central S)",
      note: "Se conserva en el encuentro entre cocina y dormitorio SE.",
    },
    {
      id: "p1-c9",
      shortLabel: "C9",
      x: 7.985, y: 10.505,
      status: "existing",
      label: "Pilar C9 (existente — esquina SE)",
      note: "Se conserva en esquina SE de la casa.",
    },
  ],

  // Vigas y pórticos estructurales aprobados
  beams: [
    {
      id: "p1-v-sala",
      x1: 5.075, y1: 1.575,
      x2: 5.075, y2: 6.305,
      kind: "main",
      shortLabel: "V-Sala 4.73 m",
      spanM: 4.73,
      label: "Viga principal N–S Sala (C2–C5)",
      note: "Viga aprobada oculta en cielo raso entre C2 y C5; deja la sala libre sin pilares en medio.",
    },
    {
      id: "p1-v-y2",
      x1: 0.12, y1: 6.305,
      x2: 7.985, y2: 6.305,
      kind: "portal",
      shortLabel: "Pórtico Y2",
      spanM: 7.87,
      label: "Pórtico continuo Y2 (P-O2 → C4–C5–C6)",
      note: "Pórtico sísmico aprobado de 4 columnas: puente de 1.94 m sobre patio + 3.02 m comedor + 2.91 m escalera.",
    },
    {
      id: "p1-v-y3",
      x1: 0.12, y1: 10.505,
      x2: 7.985, y2: 10.505,
      kind: "portal",
      shortLabel: "Pórtico Y3",
      spanM: 7.87,
      label: "Pórtico continuo Y3 (P-O3 → C7–C8–C9)",
      note: "Pórtico sísmico trasero aprobado de 4 columnas: puente de 1.94 m sobre patio + 3.02 m cocina + 2.91 m dormitorio SE.",
    },
    {
      id: "p1-v-c4-c7",
      x1: 2.055, y1: 6.305,
      x2: 2.055, y2: 10.505,
      kind: "main",
      shortLabel: "Viga C4–C7",
      spanM: 4.20,
      label: "Viga / eje continuo N–S C4–C7 (x = 2.055)",
      note: "Viga aprobada que conecta en línea recta la columna C4 (eje Y2) con C7 (eje Y3) en x = 2.055 m. Amarre longitudinal de 4.20 m que rigidiza el bloque trasero e integra C7 al pórtico.",
    },
  ],

  // Mobiliario esquemático y aparatos sanitarios
  furniture: [
    {
      id: "p1-auto",
      type: "car",
      x: 0.72, y: 1.48, w: 1.72, h: 3.92,
      label: "Vehículo (esquemático)",
      note: "Auto sedán/SUV compacto (~1.72 × 3.92 m). Holgura lateral de ~0.50 m respecto al muro sala; entra sesgado por el chaflán evitando el poste exterior.",
    },
    {
      type: "sofa-l",
      x: 5.25, y: 1.85, w: 2.45, h: 1.55,
      orient: "ne",
      label: "Sofá en L",
    },
    { type: "table-round", x: 6.18, y: 3.85, r: 0.45, label: "Mesa centro" },
    { type: "tv-console", x: 7.45, y: 3.30, w: 0.36, h: 1.45, label: "Mueble TV" },
    { type: "dining", x: 2.58, y: 6.32, w: 1.48, h: 0.88, seats: 4, label: "Comedor 4p" },
    {
      type: "kitchen-counter-l",
      x: 2.50, y: 8.55, w: 2.46, h: 1.84,
      label: "Mesón cocina en L",
    },
    { type: "fridge", x: 4.30, y: 9.05, w: 0.65, h: 0.68, label: "Refri" },
    { type: "bar-stools", x: 4.18, y: 7.66, count: 2, label: "Barra 2 bancos" },
    { type: "toilet", x: 6.12, y: 7.82, w: 0.40, h: 0.48, orient: "s", label: "Inodoro" },
    { type: "basin", x: 6.42, y: 7.34, w: 0.38, h: 0.30, label: "Lavamanos bajo esc." },
    { type: "bed", x: 5.75, y: 8.95, w: 1.98, h: 1.32, size: "double", orient: "e", label: "Cama" },
    { type: "laundry", x: 0.14, y: 11.12, w: 0.90, h: 0.78, label: "Lavadero SO" },
    { type: "washer", x: 7.22, y: 11.20, w: 0.66, h: 0.66, label: "Lavadora" },
  ],

  exteriorObjects: [
    {
      id: "ext-poste",
      type: "pole",
      x: 0.85, y: -1.50,
      label: "Poste exterior (calle)",
      note: "Poste en vía pública a 1.50 m del borde Norte del predio; obliga a entrar sesgado por el portón en L.",
    },
  ],

  dimensions: [
    // Cadena horizontal superior (anchos E–O)
    { axis: "h", y: -0.32, x1: 0.09, x2: 2.84, text: "2.75 cochera", side: "top" },
    { axis: "h", y: -0.32, x1: 2.93, x2: 7.94, text: "5.01 sala", side: "top" },

    // Cadena vertical izquierda (N–S)
    { axis: "v", x: 1.76, y1: 0.00, y2: 5.85, text: "5.85", side: "left" },
    { axis: "v", x: 1.76, y1: 5.94, y2: 7.56, text: "1.62", side: "left" },
    { axis: "v", x: 1.76, y1: 7.65, y2: 10.46, text: "2.90", side: "left" },
    { axis: "v", x: 1.76, y1: 10.55, y2: 12.00, text: "1.45", side: "left" },

    // Cadena vertical derecha (fuera del catastro 8.50 m)
    { axis: "v", x: 8.88, y1: 0.00, y2: 1.53, text: "1.53", side: "right" },
    { axis: "v", x: 8.88, y1: 1.62, y2: 6.17, text: "4.55", side: "right" },
    { axis: "v", x: 8.88, y1: 6.26, y2: 9.35, text: "3.09 esc.", side: "right" },
    { axis: "v", x: 8.88, y1: 9.44, y2: 10.46, text: "1.02", side: "right" },
    { axis: "v", x: 8.88, y1: 10.55, y2: 12.00, text: "1.45", side: "right" },

    // Ancho interior cocina
    { axis: "h", y: 10.78, x1: 2.45, x2: 5.03, text: "2.58 cocina", side: "bottom" },
    { axis: "h", y: 10.78, x1: 5.12, x2: 7.94, text: "2.82 dorm.", side: "bottom" },

    // Ancho total ocupado actual
    { axis: "h", y: 12.34, x1: 0.00, x2: 8.03, text: "8.03 m (ocupado actual)", side: "bottom" },
  ],

  notes: [
    "Estructura aprobada en diseño base: pilares P-O0, P-O1, P-O2, P-O3, C1b, C3b y vigas V-Sala (C2–C5), Viga C4–C7, Pórtico Y2 y Pórtico Y3.",
    "Cochera de 2.75 m libres: se recorta ~0.83 m del antiguo Cuarto NO; portón en L abre hacia afuera esquivando el poste exterior.",
    "ATENCIÓN ESTRUCTURAL: la columna existente C1 (x=2.055) queda dentro de la cochera → requiere viga de transferencia o nueva columna C1' (x=2.885).",
    "Escalera en L fijada exactamente en x = 5.12→7.94, y = 6.26→9.35 (alineada con 2.ª y 3.ª planta).",
    "Baño social (0.91 × 1.06 m) bajo la escalera incluye lavamanos e inodoro.",
    "Revisar altura libre bajo el tramo final de la escalera sobre la esquina NE del Dormitorio 1.",
  ],
};
