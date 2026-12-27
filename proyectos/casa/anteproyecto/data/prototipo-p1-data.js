/**
 * Prototipo Propuesto — 1.ª Planta (adaptado al terreno real 8.03 × 12.00 m).
 * Mantiene la lógica de Planner 5D (cochera con portón en L + acceso sesgado por poste,
 * sala amplia, comedor, cocina abierta con barra, escalera en L, baño social bajo escalera
 * y dormitorio trasero SE) sobre la geometría real confirmada el 2026-12-23.
 *
 * Escalera en L con doble abanico a 30° (eje idéntico en las 3 plantas · 18 contrahuellas):
 *   - Tramo 1 (O→E): x = 5.12 → 6.99, y = 6.26 → 7.21 (1.87 × 0.95 m · 7 huellas / 8C)
 *   - Abanico 1 NE:  x = 6.99 → 7.94, y = 6.26 → 7.21 (0.95 × 0.95 m · 3 pasos a 30° · +1.42→+1.78 m)
 *   - Tramo 2 (N→S): x = 6.99 → 7.94, y = 7.21 → 8.31 (0.95 × 1.10 m · 4 huellas / 5C)
 *   - Abanico 2 SE:  x = 6.99 → 7.94, y = 8.31 → 9.35 (0.95 × 1.04 m · 3 pasos a 30° · +2.67→+3.02 m)
 *   - Salida (E→O):  x = 6.99, y = 8.31 → 9.35 (1.04 m libres · 18.ª C directo al Estar/Hall P2)
 */
window.CasaPlan = window.CasaPlan || {};
window.CasaPlan.PROTOTIPO_P1_DATA = {
  id: "p1",
  shortLabel: "1.ª Planta",
  badge: "Prototipo · P1",
  subtitle: "Cochera en L (2.75 m libres) · Sala · Comedor · Cocina · Escalera en L doble abanico · h libre 2.80 m / piso-piso 3.20 m",

  meta: {
    titulo: "Prototipo Propuesto — 1.ª Planta",
    codigoPredial: "048-5153-010-0-0-0-1",
    areaCatastralM2: 100.87,
    areaOcupadaRealM2: 95.2,
    areaConstruidaM2: 61.5,
    alturaLibreM: 2.80,
    nivelPisoAPisoM: 3.20,
    nivelPisoTerminadoM: 0.00,
    espesorEntrepisoM: 0.40,
    espesorMuroM: 0.09,
    sistemaEstructural: "Hormigón existente (recrecido a 3.20 m) + estructura metálica y tumbado gypsum",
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
    { x: 2.01, y: 10.55 },
    { x: 2.01, y: 6.26 },
    { x: 2.84, y: 6.26 },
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
      x: 0.09, y: 0.00, w: 2.75, h: 6.26,
      points: [
        { x: 1.50, y: 0.00 },
        { x: 2.84, y: 0.00 },
        { x: 2.84, y: 6.26 },
        { x: 0.09, y: 6.26 },
        { x: 0.09, y: 1.50 },
      ],
      fill: "#f1f5f9",
      zone: "exterior",
      exterior: true,
      areaOverride: 16.16,
      labelPos: { x: 1.45, y: 0.65 },
      areaLabel: "2.75 m libres",
      dimsLabel: "2.75 × 6.26 m",
      note: "Recorta ~0.83 m al antiguo Cuarto NO para ganar 2.75 m libres de ancho y 6.26 m de fondo hasta el eje C4 / Pórtico Y2. Ingreso sesgado por chaflán NO con portón en L abriendo hacia afuera para esquivar el poste exterior.",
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
        { x: 5.03, y: 6.17 },
        { x: 5.03, y: 6.35 },
        { x: 2.93, y: 6.35 },
      ],
      fill: "#fff8eb",
      areaOverride: 24.29,
      labelPos: { x: 5.42, y: 3.70 },
      dimsLabel: "5.01 × 5.08 m (L)",
      note: "Sala integrada en L aprovechando el espacio remanente del antiguo cuarto NO. Ingreso principal desde cochera/zaguán por muro Oeste; amplia ventana al Norte.",
    },
    {
      id: "p1-comedor",
      name: "Comedor",
      x: 2.10, y: 6.35, w: 2.93, h: 1.21,
      fill: "#fef3c7",
      labelOffsetY: 0.04,
      note: "Alineado con el muro existente del eje C4 / Pórtico Y2 (y = 6.26, dando 6.26 m de fondo a la cochera). Mantiene comunicación abierta con sala y barra de cocina.",
    },
    {
      id: "p1-cocina",
      name: "Cocina",
      x: 2.10, y: 7.56, w: 2.93, h: 2.90,
      fill: "#ffedd5",
      labelPos: { x: 3.60, y: 9.05 },
      note: "Cocina abierta con barra desayunadora y 2 bancos hacia el comedor. Muro Oeste alineado en línea recta con el comedor (eje C4–C7, x = 2.01 m), conservando la pared exterior existente y embebiendo la columna C7 en la esquina.",
    },
    {
      id: "p1-vestibulo-bano",
      name: "Hall escalera",
      x: 5.12, y: 7.21, w: 0.74, h: 1.14,
      fill: "#f1f5f9",
      compact: true,
      labelPos: { x: 5.49, y: 7.72 },
      note: "Circulación con vano abierto de 1.14 m (x = 5.03, y = 7.21 → 8.35) desde comedor/cocina hacia el baño social y el dormitorio trasero SE (2.80 m libres bajo losa plana P2).",
    },
    {
      id: "p1-bano-social",
      name: "Baño social",
      x: 5.95, y: 7.30, w: 0.95, h: 1.05,
      fill: "#e0f2fe",
      compact: true,
      labelPos: { x: 6.42, y: 7.75 },
      note: "Baño social ubicado en el hueco interior de la escalera en L (doble abanico). Cuenta con 2.80 m libres bajo la losa plana del Estar escalera de P2 (y 1.53→2.42 m si se aprovecha el nicho Este bajo el Tramo 2). Incluye inodoro y lavamanos. Obra: invertir puerta para abrir hacia afuera al Hall (o corrediza) y prever extractor mecánico + ducto vertical sin cruzar Pórtico Y2 ni Viga C5–C8.",
    },
    {
      id: "p1-dormitorio-se",
      name: "Dormitorio 1",
      x: 5.12, y: 8.44, w: 2.82, h: 2.02,
      fill: "#e0e7ff",
      labelPos: { x: 6.28, y: 9.35 },
      note: "Dormitorio en 1.ª planta (esquina SE). Gálibo verificado ≥ 2.42 m en la esquina NE bajo Abanico 2 SE (+2.67 → +3.02 m menos ~0.25 m de estructura), subiendo a 2.80 m al Oeste.",
    },
  ],

  // Escalera en L con doble abanico a 30° alineada en las 3 plantas (18C · 3.20 m)
  stairs: {
    id: "p1-escalera",
    name: "Escalera en L · doble abanico (sube a 2.ª pl. · 3.20 m)",
    mode: "up",
    x: 5.12, y: 6.26,
    note: "Escalera en L pura de 0.95 m libres en caja 2.82 × 3.09 m (x = 5.12→7.94, y = 6.26→9.35). Salva 3.20 m piso a piso con 18 contrahuellas de 17.78 cm y huellas rectas de 26.7–27.5 cm (Blondel 2C+H = 60.5–63.1 cm). Tramo 1 O→E (7p, 1.87 m) → Abanico 1 NE (3 pasos a 30°, +1.42→+1.78 m) → Tramo 2 N→S (4p, 1.10 m) → Abanico 2 SE (3 pasos a 30°, +2.67→+3.02 m) → 18.ª C saliendo al Oeste en x = 6.99 directo al Estar/Hall P2 (4.00 m² intactos). Gálibo Dorm. 1 esq. NE ≥ 2.42 m.",
    runs: [
      { x: 5.12, y: 6.26, w: 1.87, h: 0.95, steps: 7, dir: "east" },
      { x: 6.99, y: 7.21, w: 0.95, h: 1.10, steps: 4, dir: "south" },
    ],
    landings: [
      { x: 6.99, y: 6.26, w: 0.95, h: 0.95, winder: { pivot: "sw", steps: 3 }, elevationLabel: "+1.42" },
      { x: 6.99, y: 8.31, w: 0.95, h: 1.04, winder: { pivot: "nw", steps: 3 }, elevationLabel: "+2.67", labelAtBottom: true },
    ],
    arrowPoints: [
      [5.25, 6.735],
      [7.465, 6.735],
      [7.465, 8.83],
      [6.82, 8.83],
    ],
    label: { x: 6.05, y: 6.50, text: "SUBE →" },
    specs: {
      tipo: "En L (doble abanico 30°)",
      anchoLibreM: 0.95,
      desnivelM: 3.20,
      contrahuellas: 18,
      contrahuellaCm: "17.78",
      huellaCm: "26.7–27.5",
      blondelCm: "60.5–63.1",
      tramos: "7p (1.87 m) + Abanico NE (3p) + 4p (1.10 m) + Abanico SE (3p)",
      descansos: "Abanico NE +1.42→+1.78 m · Abanico SE +2.67→+3.02 m",
      galiboDorm1: "≥ 2.42 m en esq. NE (holgado)",
      galiboBanoHall: "2.80 m (bajo losa plana P2)",
    },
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
    // Cerramiento frontal Norte del zaguán (lindero) + cierre Este hasta muro existente
    { x: 2.84, y: 0.00, w: 5.19, h: 0.09, kind: "new", style: "zaguan-brick" },
    { x: 7.94, y: 0.09, w: 0.09, h: 1.44, kind: "new" },
    // Muro Oeste sala (recorte para cochera de 2.75 m libres)
    { x: 2.84, y: 1.00, w: 0.09, h: 5.26, kind: "new" },
    // Quiebre cochera → comedor (conserva tramo existente en eje C4 / Pórtico Y2)
    { x: 2.01, y: 6.26, w: 0.92, h: 0.09, kind: "existing" },
    // Muro Oeste comedor y cocina (existente, alineado en eje C4–C7)
    { x: 2.01, y: 6.26, w: 0.09, h: 4.29, kind: "existing" },
    // Muro Sur casa (completo hasta C7)
    { x: 2.01, y: 10.46, w: 6.02, h: 0.09, kind: "existing" },
    // Muro divisor Sala / Escalera (deja paso abierto al comedor en x=2.93..5.03)
    { x: 5.03, y: 6.17, w: 3.00, h: 0.09, kind: "new" },
    // Muro central N-S (arranca en y=8.35 al ras del Dorm. 1, dejando vano abierto de 1.14 m al Hall escalera)
    { x: 5.03, y: 8.35, w: 0.09, h: 2.20, kind: "existing" },
    // Muros baño social (bajo escalera)
    { x: 5.86, y: 7.21, w: 0.09, h: 1.23, kind: "new" },
    { x: 6.90, y: 7.21, w: 0.09, h: 1.23, kind: "new" },
    { x: 5.86, y: 7.21, w: 1.13, h: 0.09, kind: "new" },
    // Muro Norte Dormitorio SE
    { x: 5.03, y: 8.35, w: 1.96, h: 0.09, kind: "new" },
    { x: 6.99, y: 8.35, w: 1.04, h: 0.09, kind: "new" },
  ],

  // Puertas, ventanas y portón en L
  openings: [
    // Portón en L de la cochera (chaflán NO + tramo Oeste abriendo hacia afuera)
    {
      id: "p1-porton-l",
      type: "l-gate",
      label: "Portón de garaje en L",
      note: "Conecta con el cerramiento del zaguán en x = 2.84 y cubre el tramo Norte de cochera (1.34 m), el chaflán NO y el tramo Oeste (hasta y = 4.55 m). Abre hacia afuera para permitir giro sesgado evitando el poste exterior.",
      p0: { x: 2.84, y: 0.00 },
      p1: { x: 1.50, y: 0.00 },
      p2: { x: 0.00, y: 1.50 },
      p3: { x: 0.00, y: 4.55 },
      headerSegments: [
        [{ x: 2.84, y: 0.00 }, { x: 1.50, y: 0.00 }],
      ],
      swingOuter: [
        { x: 0.55, y: -0.95 },
        { x: -0.82, y: 0.85 },
      ],
    },
    // Cerramiento frontal del zaguán (de Este a Oeste)
    { type: "window", x: 5.75, y: 0.00, width: 1.65, orient: "h", sillH: 0.95, winH: 1.35, gridCols: 4, gridRows: 2, label: "Ventana zaguán" },
    { type: "window", x: 4.62, y: 0.00, width: 0.52, orient: "h", sillH: 0.62, winH: 1.68, gridCols: 2, gridRows: 3, label: "Ventana vertical zaguán" },
    { type: "door", x: 3.04, y: 0.045, width: 0.98, orient: "h", swing: "ne", doorH: 2.32, style: "zaguan-wood", label: "Puerta peatonal zaguán" },
    // Puerta peatonal cochera → patio Oeste
    { type: "door", x: 0.09, y: 6.26, width: 0.90, orient: "h", swing: "sw", label: "Puerta paso patio" },
    // Puerta principal sala (desde cochera/zaguán)
    { type: "door", x: 2.88, y: 1.65, width: 0.92, orient: "v", swing: "se", label: "Puerta principal" },
    // Ventana sala hacia Norte
    { type: "window", x: 5.75, y: 1.53, width: 1.65, orient: "h" },
    // Ventana sala hacia cochera (reubicada al Norte para librar pilar aprobado C1b en y = 4.65)
    { type: "window", x: 2.84, y: 3.15, width: 1.35, orient: "v" },
    // Ventana comedor hacia patio
    { type: "window", x: 2.01, y: 6.50, width: 1.00, orient: "v" },
    // Puerta cocina hacia patio Oeste
    { type: "door", x: 2.055, y: 7.75, width: 0.82, orient: "v", swing: "sw", label: "Puerta patio cocina" },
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
      specs: [
        { label: "Orden seguro de obra", value: "NO demoler C1* ni el muro Oeste antes de fundir P-O0, C1', P-O1 y C1b (con vigas de equilibrio), desmontar/apuntalar techo actual y montar Pórtico Y1.", tone: "danger" },
        { label: "Reemplazo", value: "Transfiere carga hacia la nueva columna C1' (x = 2.885 m) mediante Pórtico Y1.", tone: "warn" },
      ],
    },
    {
      id: "p1-c1n",
      shortLabel: "C1'",
      x: 2.885, y: 1.575,
      status: "new",
      label: "Nueva columna C1' (muro Oeste sala)",
      note: "Propuesta de apoyo estructural alineada con el nuevo muro de la sala y borde de cochera.",
      specs: [
        { label: "Carga est. (servicio)", value: "~9–11 ton (~27% del puente Y1 de cochera + mitad de fachada Sala).", tone: "info" },
        { label: "Cimentación", value: "Plinto nuevo conectado por viga de equilibrio subterránea con P-O0 (contrarresta excentricidad de acera).", tone: "warn" },
        { label: "Material / perfil ref.", value: "Hormigón + placa base a +3.20 m, o columna metálica continua 150×150–175×175 mm desde pedestal.", tone: "ok" },
      ],
    },
    {
      id: "p1-po0",
      shortLabel: "P-O0",
      x: 0.12, y: 1.575,
      status: "new",
      label: "Pilar P-O0 (quiebre chaflán NO — eje Y1)",
      note: "Aprobado dentro del lindero (cara exterior al ras de la vereda Oeste, x = 0.00) y alineado con C1'–C2–C3 (y = 1.575). Elimina el doble voladizo sobre la cochera, cierra el 4.º pórtico transversal Y1 y sirve de poste firme para colgar la hoja del portón.",
      specs: [
        { label: "Descarga por palanca", value: "~73% de la carga de M1' en Pórtico Y1 (~8–11 ton servicio; apoyo a 0.735 m del lindero).", tone: "warn" },
        { label: "Cimentación crítica", value: "Zapata medianera al ras de acera (x=0.00): OBLIGATORIA viga de equilibrio subterránea hacia C1' para evitar volcamiento.", tone: "danger" },
        { label: "Detalle viga puente", value: "Rigidizadores verticales de alma en el perfil IPE/W sobre P-O0 y bajo x = 0.855 m.", tone: "warn" },
        { label: "Corrosión / portón", value: "Si va en acero: pedestal hormigón elevado ≥ 15–20 cm + primer epóxico (2 manos). Sirve de poste firme para hoja del portón.", tone: "info" },
      ],
    },
    {
      id: "p1-po1",
      shortLabel: "P-O1",
      x: 0.12, y: 4.65,
      status: "new",
      label: "Pilar P-O1 (cerramiento calle Oeste)",
      note: "Aprobado en cerramiento calle Oeste, justo al terminar el portón en L (y = 4.55 m). Reduce el voladizo NO de 2 pisos y rigidiza el marco del portón.",
      specs: [
        { label: "Descarga por palanca", value: "~73% de la carga de M1b en Puente 2.76 m (~10–14 ton servicio; recibe piso del Gym P3 y bloque P2).", tone: "warn" },
        { label: "Cimentación crítica", value: "Zapata excéntrica al ras de acera: OBLIGATORIA viga de equilibrio subterránea hacia C1b (cuidar tubería de agua del patio Oeste).", tone: "danger" },
        { label: "Detalle viga puente", value: "Rigidizadores de alma en el puente IPE/W sobre P-O1 y bajo x = 0.855 m.", tone: "warn" },
        { label: "Anticorrosión", value: "Si es pilar metálico: pedestal de hormigón ≥ 15–20 cm sobre nivel de patio + primer epóxico (2 manos).", tone: "info" },
      ],
    },
    {
      id: "p1-po2",
      shortLabel: "P-O2",
      x: 0.12, y: 6.305,
      status: "new",
      label: "Pilar P-O2 (eje Y2 en cerramiento O)",
      note: "Aprobado en cerramiento calle Oeste, alineado con el eje Y2 (C4–C5–C6) para formar pórtico sísmico continuo E–O.",
      specs: [
        { label: "Descarga por palanca", value: "~62% de la carga de M2 en Pórtico Y2 (~10–14 ton servicio; luz puente 1.94 m).", tone: "warn" },
        { label: "Cimentación crítica", value: "Zapata excéntrica al ras de acera: OBLIGATORIA viga de equilibrio subterránea hacia C4 (cuidar caja de registro en x=1.45, y=7.35 y tubería de agua).", tone: "danger" },
        { label: "Detalle viga puente", value: "Rigidizadores de alma en Pórtico Y2 sobre P-O2 y bajo x = 0.855 m; cuidar rigidez sísmica N–S para evitar torsión.", tone: "warn" },
        { label: "Anticorrosión", value: "Si va en acero: pedestal hormigón ≥ 15–20 cm sobre patio + primer epóxico (2 manos).", tone: "info" },
      ],
    },
    {
      id: "p1-po3",
      shortLabel: "P-O3",
      x: 0.12, y: 10.505,
      status: "new",
      label: "Pilar P-O3 (eje Y3 en cerramiento O)",
      note: "Aprobado en cerramiento calle Oeste, alineado con el eje Y3 (C7–C8–C9, al Norte del lavadero SO) para el pórtico trasero E–O.",
      specs: [
        { label: "Descarga por palanca", value: "~62% de la carga de M3' en Pórtico Y3 (~8–11 ton servicio; recibe volado Sur de 0.95 m con bloque).", tone: "warn" },
        { label: "Cimentación crítica", value: "Zapata excéntrica al ras de acera: OBLIGATORIA viga de equilibrio subterránea hacia C7 (cuidar caja de registro en x=1.50, y=10.90 y lavadero SO).", tone: "danger" },
        { label: "Detalle viga puente", value: "Rigidizadores de alma en Pórtico Y3 sobre P-O3 y bajo x = 0.855 m.", tone: "warn" },
        { label: "Anticorrosión", value: "Si va en acero: pedestal hormigón ≥ 15–20 cm sobre patio + primer epóxico (2 manos).", tone: "info" },
      ],
    },
    {
      id: "p1-c1b",
      shortLabel: "C1b",
      x: 2.885, y: 4.65,
      status: "new",
      label: "Pilar C1b (muro Oeste sala)",
      note: "Aprobado en el nuevo muro Oeste de la sala (pareja E–O de P-O1). Recibe la viga puente sobre la cochera sin invadir el centro de la sala.",
      specs: [
        { label: "Carga est. (servicio)", value: "~10–13 ton (~27% del puente P-O1→C1b + extremo Oeste de V-Sala E–O 5.10 m).", tone: "info" },
        { label: "Cimentación", value: "Plinto nuevo amarrado con viga de equilibrio subterránea a P-O1.", tone: "warn" },
        { label: "Material / perfil ref.", value: "Hormigón con placa base a +3.20 m o columna metálica continua 150×150–175×175 mm desde pedestal.", tone: "ok" },
      ],
    },
    {
      id: "p1-c3b",
      shortLabel: "C3b",
      x: 7.985, y: 4.65,
      status: "new",
      label: "Pilar C3b (muro Este sala)",
      note: "Aprobado en el muro medianero Este (Solar #11), alineado en y = 4.65 m con P-O1 y C1b. Permite viga continua E–O sobre la sala (5.10 m libres) y rigidiza bajo el baño principal de P2.",
      specs: [
        { label: "Carga est. (servicio)", value: "~8–10 ton (apoyo Este de V-Sala E–O 5.10 m y viga transversal bajo piso Gym P3).", tone: "info" },
        { label: "Cimentación / obra", value: "Plinto nuevo medianero en muro Este (Solar #11); ejecutable en hormigón o columna metálica continua desde pedestal.", tone: "ok" },
      ],
    },
    {
      id: "p1-c2",
      shortLabel: "C2",
      x: 5.075, y: 1.575,
      status: "existing",
      label: "Pilar C2 (existente — eje central N)",
      note: "Se conserva alineado con el eje central y soporta transición metálica hacia 2.ª planta.",
      specs: [
        { label: "Carga est. (servicio)", value: "~17–19 ton (~23–25 ton mayorada) — 2.ª columna existente más cargada.", tone: "danger" },
        { label: "Zona que carga", value: "Gimnasio P3 (300–400 kg/m²), volado frontal 1.07 m y extremo Norte de V-Sala (4.73 m).", tone: "warn" },
        { label: "Calicata obligatoria", value: "Excavar plinto existente y verificar varillas reales (villa 2018); probable recalce/encamisado o columna metálica independiente.", tone: "danger" },
        { label: "Transición a P2 metal", value: "Recrecido a +3.20 m + placa base metálica con pernos de anclaje/epóxicos.", tone: "info" },
      ],
    },
    {
      id: "p1-c3",
      shortLabel: "C3",
      x: 7.985, y: 1.575,
      status: "existing",
      label: "Pilar C3 (existente — NE sala)",
      note: "Se conserva en esquina NE de la sala.",
      specs: [
        { label: "Carga est. (servicio)", value: "~9–12 ton (esquina NE de P2 con bloque, Gym P3 y cubierta metálica).", tone: "info" },
        { label: "Cimentación", value: "Verificar plinto medianero existente (calicata puntual) antes de cargar 3 plantas.", tone: "warn" },
        { label: "Transición / sismo", value: "Placa base metálica a +3.20 m; pórtico rígido metálico Este (sin diagonales; balancear rigidez con eje Oeste).", tone: "info" },
      ],
    },
    {
      id: "p1-c4",
      shortLabel: "C4",
      x: 2.055, y: 6.305,
      status: "existing",
      label: "Pilar C4 (existente — muro O comedor)",
      note: "Se conserva en la esquina NO del comedor.",
      specs: [
        { label: "Carga est. (servicio)", value: "~7–9 ton (aliviada: solo carga P1→P2 con bloque de P2, no continúa a P2 ni P3).", tone: "ok" },
        { label: "Rol en P1", value: "Recibe ~38% del puente P-O2→C4 y ancla la viga de equilibrio subterránea desde P-O2.", tone: "info" },
        { label: "Cruce sanitario obra", value: "Mantener desagüe 4\" del inodoro Baño P2 en x ≥ 2.30 m para no perforar Viga C4–C7 (x = 2.055).", tone: "warn" },
      ],
    },
    {
      id: "p1-c5",
      shortLabel: "C5",
      x: 5.075, y: 6.305,
      status: "existing",
      label: "Pilar C5 (existente — eje central / escalera)",
      note: "Eje clave de soporte en el arranque de la escalera en L.",
      specs: [
        { label: "Carga est. (servicio)", value: "~22–24 ton (~30–32 ton mayorada) — COLUMNA MÁS CARGADA DE LA CASA.", tone: "danger" },
        { label: "Área tributaria", value: "~13.2 m² en P2 + ~15.9 m² en P3 (al no subir C4, la luz Oeste pasa a 4.22 m).", tone: "warn" },
        { label: "Calicata obligatoria", value: "En suelo Guayaquil (0.8–1.0 kg/cm²) requiere plinto ~1.60×1.60 m. Verificar zapata/varillas reales y recalzar/encamisar (o independizar con acero).", tone: "danger" },
        { label: "Transición a P2 metal", value: "Recrecido a +3.20 m + placa base metálica con pernos de anclaje/epóxicos.", tone: "info" },
      ],
    },
    {
      id: "p1-c6",
      shortLabel: "C6",
      x: 7.985, y: 6.305,
      status: "existing",
      label: "Pilar C6 (existente — muro E escalera)",
      note: "Se conserva pegado al descanso de la escalera en L.",
      specs: [
        { label: "Carga est. (servicio)", value: "~10–13 ton (Pórtico Y2, arranque de escalera y muro Este de bloque P2/P3).", tone: "info" },
        { label: "Cimentación", value: "Verificar plinto medianero existente (calicata puntual) antes de cargar 3 niveles.", tone: "warn" },
        { label: "Transición / sismo", value: "Placa base metálica a +3.20 m; nodo clave del pórtico rígido metálico Este (sin diagonales).", tone: "info" },
      ],
    },
    {
      id: "p1-c7",
      shortLabel: "C7",
      x: 2.055, y: 10.505,
      status: "existing",
      label: "Pilar C7 (existente — SO cocina)",
      note: "Se conserva embebida en la esquina SO de la cocina (muro Oeste alineado en eje C4–C7).",
      specs: [
        { label: "Carga est. (servicio)", value: "~7–9 ton (aliviada: solo carga P1→P2 con bloque de P2, no continúa a P2 ni P3).", tone: "ok" },
        { label: "Rol en P1", value: "Recibe ~38% del puente P-O3→C7 y ancla la viga de equilibrio subterránea desde P-O3.", tone: "info" },
      ],
    },
    {
      id: "p1-c8",
      shortLabel: "C8",
      x: 5.075, y: 10.505,
      status: "existing",
      label: "Pilar C8 (existente — eje central S)",
      note: "Se conserva en el encuentro entre cocina y dormitorio SE.",
      specs: [
        { label: "Carga est. (servicio)", value: "~15–17 ton (~20–22 ton mayorada) — 3.ª columna existente más cargada.", tone: "warn" },
        { label: "Calicata recomendada", value: "Verificar plinto existente y varillas (villa 2018); probable recalce/encamisado para soportar P2 + P3 + volado Sur.", tone: "warn" },
        { label: "Transición a P2 metal", value: "Recrecido a +3.20 m + placa base metálica con pernos de anclaje/epóxicos.", tone: "info" },
      ],
    },
    {
      id: "p1-c9",
      shortLabel: "C9",
      x: 7.985, y: 10.505,
      status: "existing",
      label: "Pilar C9 (existente — esquina SE)",
      note: "Se conserva en esquina SE de la casa.",
      specs: [
        { label: "Carga est. (servicio)", value: "~8–11 ton (esquina SE de P2 con bloque, cocineta P3 y cubierta).", tone: "info" },
        { label: "Cimentación", value: "Verificar plinto medianero existente antes de cargar 3 plantas.", tone: "warn" },
        { label: "Transición a P2 metal", value: "Placa base metálica a +3.20 m; cierre Sur del marco longitudinal Este.", tone: "info" },
      ],
    },
    {
      id: "p1-c6b",
      shortLabel: "C6b",
      x: 7.985,
      y: 9.35,
      status: "new",
      label: "Pilar C6b (entre C6 y C9 — muro Este)",
      note: "Coincide exactamente con el fin de la escalera en L (doble abanico, P1), la pared divisoria del Dormitorio 4 (P2) y el borde Sur del hueco de escalera / inicio de cocineta (P3). Recibe el brochal Sur sin quitar ancho a los peldaños.",
      specs: [
        { label: "Carga est. (servicio)", value: "~6–8 ton (recibe Brochal Sur de escalera y muro de bloque Dorm. 4; termina en piso P3, no sube a techo).", tone: "ok" },
        { label: "Material / obra", value: "Plinto nuevo medianero; hormigón con placa base o pilar metálico continuo desde pedestal.", tone: "info" },
      ],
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
      specs: [
        { label: "Emparrillado Sala", value: "Cruza con V-Sala E–O (5.10 m) sin columna en (5.075, 4.65); conexión rígida soldada/empernada.", tone: "info" },
        { label: "Predim. y entrepiso", value: "IPE 240–270 ref. Enrasar viguetas al alma (flush framing) para mantener 40 cm totales y 2.80 m libres.", tone: "warn" },
      ],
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
      specs: [
        { label: "Transferencia / palanca", value: "Columna apeada M2 en x = 0.855 (~62% cae a P-O2, ~38% a C4). Predim. IPE 240–270 / W10.", tone: "warn" },
        { label: "Detalle obligado obra", value: "Rigidizadores verticales de alma sobre P-O2 y bajo x = 0.855; criterio sísmico NEC-SE-DS (Ω₀).", tone: "danger" },
      ],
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
      specs: [
        { label: "Transferencia / palanca", value: "Columna apeada M3' en x = 0.855 (~62% cae a P-O3, ~38% a C7). Predim. IPE 240–270 / W10.", tone: "warn" },
        { label: "Detalle obligado obra", value: "Rigidizadores verticales de alma sobre P-O3 y bajo x = 0.855; criterio sísmico NEC-SE-DS (Ω₀).", tone: "danger" },
      ],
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
      specs: [
        { label: "Cruce sanitario crítico", value: "Mantener el centro del desagüe 4\" del inodoro Baño Compartido P2 en x ≥ 2.30 m (mín. 25 cm al Este) para NO perforar el alma.", tone: "danger" },
      ],
    },
    {
      id: "p1-v-c5-c8",
      x1: 5.075, y1: 6.305,
      x2: 5.075, y2: 10.505,
      kind: "main",
      shortLabel: "Viga C5–C8",
      spanM: 4.20,
      label: "Viga principal N–S C5–C8 (eje central trasero)",
      note: "Viga aprobada que continúa V-Sala (C2–C5) hacia el fondo sobre el paso abierto del Hall escalera (y = 7.21 → 8.35). Carga el eje central de 2.ª y 3.ª planta, recibe las viguetas de cocina/dormitorio y los brochales del hueco de la escalera.",
      specs: [
        { label: "Predim. y brochales", value: "IPE 220–240 ref. en 4.20 m: recibe brochales metálicos de escalera sin requerir columna C5b.", tone: "info" },
        { label: "Cruce ventilación", value: "Desviar el ducto de extractor de baños interiores sin cortar ni perforar el perfil.", tone: "warn" },
      ],
    },
    {
      id: "p1-v-y1",
      x1: 0.12, y1: 1.575,
      x2: 7.985, y2: 1.575,
      kind: "portal",
      shortLabel: "Pórtico Y1 (IPE/W)",
      spanM: 7.87,
      label: "Pórtico continuo Y1 (P-O0 → C1'–C2–C3)",
      note: "4.º pórtico transversal continuo aprobado en diseño base (perfil IPE/W): puente corto de 2.76 m sobre la cochera (P-O0 → C1') + 2.19 m + 2.91 m. Elimina el doble voladizo NO y sirve como apoyo #1 de la viga longitudinal V-Oeste.",
      specs: [
        { label: "Transferencia / palanca", value: "Columna apeada M1' en x = 0.855 (~73% cae a P-O0, ~27% a C1'). Predim. IPE 240–270 / W10.", tone: "warn" },
        { label: "Detalle obligado obra", value: "Rigidizadores verticales de alma sobre P-O0 y bajo x = 0.855; criterio sísmico NEC-SE-DS (Ω₀).", tone: "danger" },
        { label: "Gálibo portón en L", value: "Verificar altura libre del portón bajo viga (~2.75–2.85 m libres con piso-piso 3.20 m).", tone: "info" },
      ],
    },
    {
      id: "p1-v-po1",
      x1: 0.12, y1: 4.65,
      x2: 2.885, y2: 4.65,
      kind: "portal",
      shortLabel: "Puente 2.76 m",
      spanM: 2.76,
      label: "Viga puente P-O1 → C1b",
      note: "Viga puente aprobada en diseño base que cruza sobre la parte trasera de la cochera (y = 4.65 m) como apoyo #2 de V-Oeste (perfil IPE/W) para transferir la carga del borde Oeste de P2/P3. Deja 3.08 m libres entre P-O0 y P-O1.",
      specs: [
        { label: "Transferencia / palanca", value: "Columna apeada M1b en x = 0.855 (~73% cae a P-O1, ~27% a C1b). Predim. IPE 240–270 / W10.", tone: "warn" },
        { label: "Detalle obligado obra", value: "Rigidizadores verticales de alma sobre P-O1 y bajo x = 0.855; criterio sísmico NEC-SE-DS (Ω₀).", tone: "danger" },
      ],
    },
    {
      id: "p1-v-sala-eo",
      x1: 2.885, y1: 4.65,
      x2: 7.985, y2: 4.65,
      kind: "main",
      shortLabel: "V-Sala E–O 5.10 m",
      spanM: 5.10,
      label: "Viga E–O Sala (C1b–C3b)",
      note: "Viga E–O aprobada en diseño base que da continuidad a P-O1 → C1b → C3b salvando los 5.10 m de la sala sin pilar central.",
      specs: [
        { label: "Continuidad estructural", value: "Continúa Puente 2.76 m (reduce momento positivo en la luz de 5.10 m); conexión rígida al cruzar V-Sala.", tone: "info" },
        { label: "Predim. y entrepiso", value: "IPE 240–270 ref. Enrasar viguetas al alma (flush framing) para mantener paquete de ~40 cm.", tone: "warn" },
      ],
    },
    {
      id: "p1-v-borde-o",
      x1: 0.855, y1: 1.575,
      x2: 0.855, y2: 10.505,
      kind: "main",
      shortLabel: "Viga I Oeste (4 apoyos)",
      spanM: 8.93,
      label: "Viga longitudinal IPE/W borde Oeste (x = 0.855)",
      note: "Viga longitudinal en 'I' aprobada en diseño base, apoyada en los 4 pórticos transversales (Y1 en 1.575, puente 4.65, Y2 en 6.305 y Y3 en 10.505). Luces de 3.08 m, 1.65 m y 4.20 m; quedan volados livianos de 1.07 m al Norte y 0.95 m al Sur.",
      specs: [
        { label: "Predim. y rigidez", value: "Viga maestra IPE 240–270 continua sobre los 4 puentes; recibe columnas metálicas M1'–M1b–M2–M3'.", tone: "info" },
        { label: "Transferencia / sismo", value: "Rigidizadores de alma en los 4 cruces. Rigidez N–S clave para evitar torsión frente al muro ciego Este.", tone: "warn" },
      ],
    },
    {
      id: "p1-v-esc",
      shortLabel: "Brochal esc.",
      x1: 5.075,
      y1: 9.35,
      x2: 7.985,
      y2: 9.35,
      kind: "header",
      spanM: 2.91,
      label: "Brochal Sur hueco escalera",
      note: "Viga secundaria en y = 9.35 m que cierra el borde Sur del hueco de la escalera en L (doble abanico), alineada con el muro Norte de Dormitorio 4 (P2) y el borde de la Cocineta (P3). Descarga directo entre Viga metálica C5–C8 y C6b.",
      specs: [
        { label: "Perfil / función", value: "Perfil metálico IPE o 2C cajón en el entrepiso steel deck; recibe la zanca metálica y el muro de bloque normal (9 cm) de Dorm. 4.", tone: "info" },
      ],
    },
    {
      id: "p1-v-esc-int-ns",
      shortLabel: "Brochal int. N–S",
      x1: 6.99,
      y1: 7.21,
      x2: 6.99,
      y2: 9.35,
      kind: "header",
      spanM: 2.14,
      label: "Brochal interior N–S hueco escalera (x = 6.99)",
      note: "Enmarca el borde Oeste del hueco en L entre y = 7.21 y el Brochal Sur (y = 9.35), sin invadir el gálibo del Tramo 1 ni del Abanico 1 NE. Recibe el desembarque superior de la escalera (y = 8.31 → 9.35) y el borde de la losa del Estar escalera P2.",
    },
    {
      id: "p1-v-esc-int-eo",
      shortLabel: "Brochal int. E–O",
      x1: 5.075,
      y1: 7.21,
      x2: 6.99,
      y2: 7.21,
      kind: "header",
      spanM: 1.92,
      label: "Brochal interior E–O hueco escalera (y = 7.21)",
      note: "Cierra el quiebre interior en L del hueco de la escalera (borde Sur del Tramo 1), transmitiendo la carga del brochal x = 6.99 hacia la viga central C5–C8 (apoyable en la esquina del baño social si se requiere).",
    },
    {
      id: "p1-v-bano-p2",
      shortLabel: "Vigueta baño P2",
      x1: 0.855,
      y1: 7.8,
      x2: 5.075,
      y2: 7.8,
      kind: "secondary",
      spanM: 4.22,
      label: "Vigueta reforzada E–O bajo pared húmeda Baño P2 (y = 7.80)",
      note: "Muy recomendable como viga/vigueta metálica secundaria reforzada: la pared húmeda Sur del Baño Compartido de 2.ª planta (y = 7.80 m) es de bloque normal (9 cm) con tuberías empotradas y requiere control de flecha (L/480). Apoya en Viga I Oeste (0.855), Viga C4–C7 (2.055) y Viga C5–C8 (5.075).",
      specs: [
        { label: "Muy recomendable (bloque 9 cm)", value: "Viga/vigueta metálica secundaria reforzada bajo el steel deck para soportar la pared húmeda de bloque con tuberías empotradas (control de flecha L/480).", tone: "warn" },
      ],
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
    { type: "dining", x: 2.55, y: 6.58, w: 1.48, h: 0.88, seats: 4, label: "Comedor 4p" },
    {
      type: "kitchen-counter-l",
      x: 2.15, y: 8.55, w: 2.81, h: 1.84,
      label: "Mesón cocina en L",
    },
    { type: "fridge", x: 4.30, y: 9.05, w: 0.65, h: 0.68, label: "Refri" },
    {
      id: "p1-barra-desayunador",
      type: "breakfast-bar",
      x: 4.10, y: 8.38, w: 0.93, h: 0.30,
      stools: 2,
      stoolSide: "n",
      roundSide: "w",
      label: "Mesoncito desayunador + 2 bancos",
      note: "Mesoncito desayunador liviano (0.93 × 0.30 m, sin murete de bloque) adosado al muro central en y = 8.38 m, con 2 bancos al Norte y refrigeradora detrás.",
    },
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
    { axis: "v", x: 1.76, y1: 0.00, y2: 6.26, text: "6.26", side: "left" },
    { axis: "v", x: 1.76, y1: 6.35, y2: 7.56, text: "1.21", side: "left" },
    { axis: "v", x: 1.76, y1: 7.65, y2: 10.46, text: "2.90", side: "left" },
    { axis: "v", x: 1.76, y1: 10.55, y2: 12.00, text: "1.45", side: "left" },

    // Cadena vertical derecha (fuera del catastro 8.50 m)
    { axis: "v", x: 8.88, y1: 0.00, y2: 1.53, text: "1.53", side: "right" },
    { axis: "v", x: 8.88, y1: 1.62, y2: 6.17, text: "4.55", side: "right" },
    { axis: "v", x: 8.88, y1: 6.26, y2: 7.21, text: "0.95 A1", side: "right" },
    { axis: "v", x: 8.88, y1: 7.21, y2: 8.31, text: "1.10 (4p)", side: "right" },
    { axis: "v", x: 8.88, y1: 8.31, y2: 9.35, text: "1.04 A2", side: "right" },
    { axis: "v", x: 8.88, y1: 9.44, y2: 10.46, text: "1.02", side: "right" },
    { axis: "v", x: 8.88, y1: 10.55, y2: 12.00, text: "1.45", side: "right" },

    // Ancho interior cocina
    { axis: "h", y: 10.78, x1: 2.10, x2: 5.03, text: "2.93 cocina", side: "bottom" },
    { axis: "h", y: 10.78, x1: 5.12, x2: 7.94, text: "2.82 dorm.", side: "bottom" },

    // Ancho total ocupado actual
    { axis: "h", y: 12.34, x1: 0.00, x2: 8.03, text: "8.03 m (ocupado actual)", side: "bottom" },

    // Cotas interiores de escalera en L (doble abanico, ancho 0.95 m) y vano Hall escalera
    { axis: "v", x: 5.20, y1: 6.26, y2: 7.21, text: "0.95", side: "right" },
    { axis: "v", x: 5.14, y1: 7.21, y2: 8.35, text: "1.14", side: "right" },
    { axis: "h", y: 7.11, x1: 5.12, x2: 6.99, text: "1.87 (7p)", side: "top" },
    { axis: "h", y: 7.75, x1: 6.99, x2: 7.94, text: "0.95", side: "top" },
  ],

  notes: [
    {
      title: "Cargas y sistema estructural",
      tone: "info",
      items: [
        { label: "Total hacia P1 (servicio)", text: "~124 ton (P2 ~57 ton con bloque + P3/Gym ~58 ton + cubierta ~9 ton). Aun con bloque normal ahorra ~35–50 ton vs losas macizas de hormigón." },
        { label: "Sistema mixto", text: "Pilares existentes C2–C9 hormigón + pilares nuevos hormigón/acero + pilares y losa metálica (steel deck) en P2/P3 como pórticos rígidos a momento (sin diagonales) y paredes de bloque normal (9 cm)." },
        { label: "Vigas de transferencia", text: "Y1, Puente 2.76, Y2, Y3 y Viga I Oeste (IPE 240–270 / W10 ref.) con rigidizadores de alma en x = 0.855 y apoyos P-O (criterio NEC-SE-DS)." },
        { label: "Control sísmico", text: "Pórticos rígidos a momento balanceados en E–O y N–S (sin diagonales). Verificar deriva ≤ 2% y anclaje de bloque en ETABS/SAP2000." },
      ],
    },
    {
      title: "Cimentación, demolición y alertas",
      tone: "danger",
      items: [
        { label: "Calicata obligatoria", text: "Excavar y revisar varillas en C5 (~22–24 ton; plinto ~1.60×1.60 m en suelo Guayaquil) y C2 (~17–19 ton); verificar también C8 (~15–17 ton)." },
        { label: "Vigas de equilibrio Oeste", text: "Obligatorias bajo tierra amarrando P-O0↔C1', P-O1↔C1b, P-O2↔C4 y P-O3↔C7 por zapata medianera al ras de acera (cuidar agua y cajas CR)." },
        { label: "Orden seguro por C1*", text: "NO demoler C1* ni muro Oeste del cuarto NO antes de fundir P-O0, C1', P-O1, C1b, apuntalar/desmontar techo actual y montar Pórtico Y1." },
        { label: "Anticorrosión P-O", text: "Si P-O0..P-O3 van en acero: pedestal de hormigón elevado ≥ 15–20 cm sobre piso + primer epóxico (2 manos) y esmalte industrial." },
      ],
    },
    {
      title: "Alturas, entrepiso y escalera",
      tone: "neutral",
      items: [
        { label: "Alturas P1 (obra)", text: "NPT +0.00 m · libre 2.80 m bajo gypsum · entrepiso ~0.40 m → piso-piso P1→P2 = 3.20 m (recrecido ~0.70 m sobre 2.50 m actuales)." },
        { label: "Enrasado (flush framing)", text: "Embutir viguetas secundarias al alma de V-Sala y V-Sala E–O (IPE 240–270) para mantener 40 cm reales y no bajar la altura libre." },
        { label: "Escalera doble abanico", text: "Caja 2.82×3.09 m, ancho 0.95 m, 18C×17.78 cm, Blondel 60.5–63.1 cm. Gálibo Dorm. 1 esq. NE ≥ 2.42 m; Baño social y Hall 2.80 m libres." },
      ],
    },
    {
      title: "Arquitectura e instalaciones en obra",
      tone: "ok",
      items: [
        { label: "Cochera y portón en L", text: "2.75 m libres (recorte ~0.83 m cuarto NO); portón abre hacia afuera esquivando poste. Revisar gálibo bajo Pórtico Y1." },
        { label: "Cruce sanitario C4–C7", text: "Mantener desagüe 4\" del inodoro Baño P2 en x ≥ 2.30 m (mín. 25 cm al Este) para no perforar el alma de Viga C4–C7." },
        { label: "Baño social (0.95×1.05 m)", text: "Invertir puerta para abrir hacia afuera al Hall (o corrediza) y prever extractor mecánico + ducto sin cruzar Pórtico Y2 ni Viga C5–C8." },
      ],
    },
  ],
};
