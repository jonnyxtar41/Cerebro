/**
 * Prototipo Propuesto — 3.ª Planta (terraza techada con estructura metálica).
 * Incluye zona gym, sala social, cocineta SE, hueco/llegada correcta de escalera en L (doble abanico a 30°)
 * (corrigiendo la omisión de Planner 5D) y reserva para futuro medio baño sobre bajante de P2.
 */
window.CasaPlan = window.CasaPlan || {};
window.CasaPlan.PROTOTIPO_P3_DATA = {
  id: "p3",
  shortLabel: "3.ª Planta",
  badge: "Prototipo · P3",
  subtitle: "Terraza techada abierta · Muros E y S · Balcón N/NO/O · h libre 3.00–3.20 m · Gym · Sala · Cocineta SE",

  meta: {
    titulo: "Prototipo Propuesto — 3.ª Planta (Terraza techada)",
    codigoPredial: "048-5153-010-0-0-0-1",
    areaCatastralM2: 100.87,
    areaConstruidaM2: 78.6,
    alturaLibreM: 3.10,
    alturaLibreRango: "3.00–3.20 m",
    nivelPisoTerminadoM: 6.35,
    espesorMuroM: 0.09,
    sistemaEstructural: "Pilares y cubierta metálica liviana + muros E/S de bloque 9 cm y baranda N/NO/O (NPT +6.35 m)",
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

  // Plantas inferiores disponibles como huella/calco (reutiliza PROTOTIPO_P1_DATA y PROTOTIPO_P2_DATA)
  refFloors: ["p1", "p2"],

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
      dimsLabel: "7.04 × 5.58 m",
      note: "Terraza techada abierta con estructura metálica para gimnasio y actividades sociales (muros completos solo al Este y Sur; balcón abierto con baranda en N/NO/O). Losa steel deck 350–400 kg/m² (cal. 20, L/480): cerrar viguetas a 0.50–0.60 m bajo pesas, piso de caucho 15–20 mm y ubicar racks pesados sobre ejes Y1, y = 4.65 y eje central (no en volado N de 1.07 m).",
    },
    {
      id: "p3-sala",
      name: "Sala / Estar social",
      x: 0.90, y: 6.17, w: 4.13, h: 3.18,
      fill: "#fffbeb",
      labelPos: { x: 2.62, y: 7.65 },
      note: "Área social junto a la llegada/baranda de la escalera en L. Sofá en L con mesa de centro, con > 2.00 m libres al desembarcar.",
    },
    {
      id: "p3-llegada-esc",
      name: "Llegada esc.",
      x: 5.12, y: 7.21, w: 1.87, h: 2.14,
      fill: "#fef9c3",
      compact: true,
      labelPos: { x: 6.02, y: 8.25 },
      note: "Área libre de llegada (1.87 × 2.14 m = 4.00 m²) junto al hueco en L de la escalera (NPT +6.35 m). Desembarca al Oeste en x = 6.99 con > 2.00 m libres hacia la Sala social y sin interferir con la barra de la cocineta.",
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

  // Hueco y llegada de escalera en L (doble abanico a 30°) desde 2.ª planta
  stairs: {
    id: "p3-escalera",
    name: "Hueco y llegada escalera en L · doble abanico (NPT +6.35 m)",
    mode: "arrival",
    x: 5.12, y: 6.26,
    note: "Hueco en L pura (ancho libre 0.95 m, doble abanico 30°, 18C × 17.50 cm, H 26.7–27.5 cm, Blondel 60.0–62.5 cm) que sube 3.15 m desde la 2.ª planta. Protegido con baranda ≥ 0.95 m en todo el contorno del hueco, dejando abierta únicamente la salida frontal al Oeste (x = 6.99) con 4.00 m² libres hacia la Sala social. Cotas en abanicos relativas a NPT P2 (+3.20 m).",
    runs: [
      { x: 5.12, y: 6.26, w: 1.87, h: 0.95, steps: 7, dir: "east" },
      { x: 6.99, y: 7.21, w: 0.95, h: 1.10, steps: 4, dir: "south" },
    ],
    landings: [
      { x: 6.99, y: 6.26, w: 0.95, h: 0.95, winder: { pivot: "sw", steps: 3 }, elevationLabel: "+1.40" },
      { x: 6.99, y: 8.31, w: 0.95, h: 1.04, winder: { pivot: "nw", steps: 3 }, elevationLabel: "+2.63", labelAtBottom: true },
    ],
    voidPolygon: [
      { x: 5.12, y: 6.26 },
      { x: 7.94, y: 6.26 },
      { x: 7.94, y: 9.35 },
      { x: 6.99, y: 9.35 },
      { x: 6.99, y: 7.21 },
      { x: 5.12, y: 7.21 },
    ],
    arrowPoints: [
      [5.25, 6.735],
      [7.465, 6.735],
      [7.465, 8.83],
      [6.82, 8.83],
    ],
    railingLines: [
      { x1: 5.12, y1: 6.26, x2: 7.94, y2: 6.26 },
      { x1: 5.12, y1: 6.26, x2: 5.12, y2: 7.21 },
      { x1: 5.12, y1: 7.21, x2: 6.99, y2: 7.21 },
      { x1: 6.99, y1: 7.21, x2: 6.99, y2: 8.31 },
      { x1: 6.99, y1: 9.35, x2: 7.94, y2: 9.35 },
    ],
    label: { x: 6.05, y: 6.50, text: "LLEGADA" },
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
      barandaMinM: 0.95,
      llegada: "Salida frontal al Oeste en x = 6.99 (4.00 m² libres hacia Sala)",
    },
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
    // Muros completos únicamente en linderos Este y Sur (sin solape en esquina SE)
    { x: 7.94, y: 0.50, w: 0.09, h: 11.00, kind: "new" },
    { x: 0.81, y: 11.41, w: 7.13, h: 0.09, kind: "new" },
    // Baranda de balcón en bordes abiertos Norte y Oeste
    { x: 1.65, y: 0.50, w: 6.29, h: 0.06, kind: "railing" },
    { x: 0.81, y: 1.35, w: 0.06, h: 10.06, kind: "railing" },
  ],

  openings: [
    // Baranda diagonal del chaflán NO
    { type: "railing-diag", x1: 0.81, y1: 1.35, x2: 1.65, y2: 0.50 },
  ],

  columns: [
    {
      id: "p3-c4v", shortLabel: "M2", x: 0.855, y: 6.305, status: "new",
      label: "Columna metálica M2 (cubierta)",
      note: "Soporta pórtico metálico central.",
      specs: [
        { label: "Perfil cubierta (ref.)", value: "Tubo estructural 120×120×3–4 mm; recibe Pórtico techo Y2 y viga de amarre/canaleta pluvial Oeste.", tone: "info" },
      ],
    },
    {
      id: "p3-c2", shortLabel: "C2", x: 5.075, y: 1.575, status: "existing",
      label: "Eje C2 (cubierta metálica)",
      note: "Alineado con C2 de 1.ª y 2.ª planta.",
      specs: [
        { label: "Perfil cubierta (ref.)", value: "Tubo estructural 120×120×3–4 mm (~115 kg/m² total con mantenimiento); amarrar con viga longitudinal N–S.", tone: "info" },
      ],
    },
    {
      id: "p3-c3", shortLabel: "C3", x: 7.985, y: 1.575, status: "existing",
      label: "Eje C3 (muro E cubierta)",
      note: "Alineado con C3 de 1.ª y 2.ª planta.",
      specs: [
        { label: "Perfil cubierta (ref.)", value: "Tubo estructural 120×120×3–4 mm; borde alto (Este) de la pendiente pluvial hacia el patio Oeste.", tone: "info" },
      ],
    },
    {
      id: "p3-c5", shortLabel: "C5", x: 5.075, y: 6.305, status: "existing",
      label: "Eje C5 (hueco escalera)",
      note: "Alineado con C5 de 1.ª y 2.ª planta.",
      specs: [
        { label: "Perfil cubierta (ref.)", value: "Tubo estructural 120×120×3–4 mm; amarra Pórtico techo Y2 y viga longitudinal central.", tone: "info" },
      ],
    },
    {
      id: "p3-c6", shortLabel: "C6", x: 7.985, y: 6.305, status: "existing",
      label: "Eje C6 (muro E escalera)",
      note: "Alineado con C6 de 1.ª y 2.ª planta.",
      specs: [
        { label: "Perfil cubierta (ref.)", value: "Tubo estructural 120×120×3–4 mm; borde alto (Este) para pendiente pluvial y amarre longitudinal N–S.", tone: "info" },
      ],
    },
    {
      id: "p3-c8", shortLabel: "C8", x: 5.075, y: 10.505, status: "existing",
      label: "Eje C8 (cocineta)",
      note: "Alineado con C8 de 1.ª y 2.ª planta.",
      specs: [
        { label: "Perfil cubierta (ref.)", value: "Tubo estructural 120×120×3–4 mm; amarra Pórtico techo Y3 y viga longitudinal central.", tone: "info" },
      ],
    },
    {
      id: "p3-c9", shortLabel: "C9", x: 7.985, y: 10.505, status: "existing",
      label: "Eje C9 (esquina SE cubierta)",
      note: "Alineado con C9 de 1.ª y 2.ª planta.",
      specs: [
        { label: "Perfil cubierta (ref.)", value: "Tubo estructural 120×120×3–4 mm; cierre Sur del amarre Este (pendiente Este → Oeste).", tone: "info" },
      ],
    },
    {
      id: "p3-m1b",
      shortLabel: "M1b (techo)",
      x: 0.855,
      y: 4.65,
      status: "new",
      label: "Columna metálica opcional M1b hasta cubierta (y = 4.65)",
      note: "A diferencia de P2 (donde M1b sí ayuda contra vibración del piso del Gym), en P3 solo sostiene cubierta liviana. Si las correas metálicas G/Z cubren los 4.73 m entre Y1 y Y2, puedes omitir M1b en P3 para ahorrar acero y dejar la fachada Oeste del gimnasio más despejada.",
    },
    {
      id: "p3-m3r",
      shortLabel: "M3'",
      x: 0.855,
      y: 10.505,
      status: "new",
      label: "Reubicar columna metálica cubierta M3 → M3' (eje Y3)",
      note: "Continúa la columna metálica M3' en eje Y3 hasta la cubierta. En estructura metálica liviana, el techo vuela sin esfuerzo los 0.95 m restantes hacia el Sur.",
    },
    {
      id: "p3-c3b",
      shortLabel: "C3b (techo)",
      x: 7.985,
      y: 4.65,
      status: "new",
      label: "Columna metálica opcional C3b hasta cubierta (muro Este)",
      note: "Continúa C3b de P2 hasta el techo únicamente si se instala la viga/cercha intermedia de cubierta y = 4.65. Al ser cubierta metálica liviana, el techo puede resolverse solo con los 3 pórticos principales Y1, Y2 y Y3.",
    },
    {
      id: "p3-m1r",
      shortLabel: "M1'",
      x: 0.855,
      y: 1.575,
      status: "new",
      label: "Alinear columna metálica cubierta M1 → M1' (eje Y1)",
      note: "Continúa la columna metálica M1' desde P2 en el tramo ciego entre el chaflán (y=1.35) y la ventana Oeste del Gym (y=2.20), recibiendo directo la cercha/viga metálica frontal Y1.",
    },
  ],

  // Vigas y pórticos estructurales aprobados
  beams: [
    {
      id: "p3-v-y1",
      shortLabel: "Pórtico techo Y1",
      x1: 0.855,
      y1: 1.575,
      x2: 7.985,
      y2: 1.575,
      kind: "portal",
      spanM: 7.13,
      label: "Pórtico/cercha metálica frontal de cubierta Y1 (M1'–C2–C3)",
      note: "Viga o cercha metálica liviana sobre el eje Y1 (apoyada en M1', C2 y C3) para la cubierta termoacústica/galvalume. Da continuidad al marco sísmico metálico de 3 plantas y sostiene el alero Norte de 1.07 m.",
    },
    {
      id: "p3-v-po1",
      shortLabel: "Cercha opc. y=4.65",
      x1: 0.855,
      y1: 4.65,
      x2: 7.985,
      y2: 4.65,
      kind: "secondary",
      spanM: 7.13,
      label: "Cercha/viga metálica intermedia opcional en cubierta (y = 4.65)",
      note: "Solo necesaria si prefieres usar correas metálicas muy delgadas sobre el Gimnasio. Si usas correas G/Z diseñadas para 4.73 m de luz entre Y1 y Y2, ahorras esta cercha y sus dos columnas en P3 (M1b y C3b).",
    },
    {
      id: "p3-v-y2",
      shortLabel: "Pórtico techo Y2",
      x1: 0.855,
      y1: 6.305,
      x2: 7.985,
      y2: 6.305,
      kind: "portal",
      spanM: 7.13,
      label: "Pórtico/cercha metálica central de cubierta Y2 (M2–C5–C6)",
      note: "Viga o cercha metálica liviana principal sobre M2–C5–C6. Con cubierta metálica liviana y correas G/Z, los 3 pórticos principales (Y1, Y2, Y3) bastan para cubrir toda la terraza con luces de 4.73 m y 4.20 m.",
    },
    {
      id: "p3-v-y3",
      shortLabel: "Pórtico techo Y3",
      x1: 0.855,
      y1: 10.505,
      x2: 7.985,
      y2: 10.505,
      kind: "portal",
      spanM: 7.13,
      label: "Pórtico/cercha metálica trasera de cubierta Y3 (M3'–C8–C9)",
      note: "Viga o cercha metálica liviana sobre M3'–C8–C9 que cierra el techo sobre la cocineta y área libre Sur, con alero metálico de 0.95 m.",
    },
    {
      id: "p3-v-esc",
      shortLabel: "Brochal met. Sur",
      x1: 5.075,
      y1: 9.35,
      x2: 7.985,
      y2: 9.35,
      kind: "header",
      spanM: 2.91,
      label: "Brochal metálico Sur llegada escalera (piso steel deck P3)",
      note: "Perfil metálico (IPE o canal C doble) en el entrepiso metálico P2→P3 (y = 9.35 m) que cierra el borde Sur del hueco de llegada de la escalera metálica en L y recibe la baranda de seguridad.",
    },
    {
      id: "p3-v-esc-int-ns",
      shortLabel: "Brochal met. N–S",
      x1: 6.99,
      y1: 7.21,
      x2: 6.99,
      y2: 9.35,
      kind: "header",
      spanM: 2.14,
      label: "Brochal metálico interior N–S llegada escalera (x = 6.99)",
      note: "Perfil metálico de borde en el entrepiso steel deck (x = 6.99, y = 7.21 → 9.35) hacia el área libre «Llegada esc.» y la Sala social; recibe la zanca metálica de la escalera en L y la baranda.",
    },
    {
      id: "p3-v-esc-int-eo",
      shortLabel: "Brochal met. E–O",
      x1: 5.075,
      y1: 7.21,
      x2: 6.99,
      y2: 7.21,
      kind: "header",
      spanM: 1.92,
      label: "Brochal metálico interior E–O llegada escalera (y = 7.21)",
      note: "Perfil metálico liviano soldado/empernado en y = 7.21 m que cierra el recorte interior en L del entrepiso steel deck de 3.ª planta (borde Sur del Tramo 1).",
    },
    {
      id: "p3-v-borde-o",
      shortLabel: "Amarre/canaleta O",
      x1: 0.855,
      y1: 1.575,
      x2: 0.855,
      y2: 10.505,
      kind: "main",
      spanM: 8.93,
      label: "Viga metálica de amarre Oeste + soporte canaleta pluvial",
      note: "Viga/perfil metálico longitudinal N–S (x = 0.855 m) que conecta M1'–M2–M3' en la cubierta metálica. Da rigidez longitudinal a los pórticos de P3 y sirve de apoyo directo a la canaleta de recolección pluvial hacia el patio Oeste.",
    },
    {
      id: "p3-v-central",
      shortLabel: "Amarre central techo",
      x1: 5.075,
      y1: 1.575,
      x2: 5.075,
      y2: 10.505,
      kind: "main",
      spanM: 8.93,
      label: "Viga metálica longitudinal central cubierta (C2–C5–C8)",
      note: "Viga metálica longitudinal de amarre sobre C2–C5–C8 en nivel de cubierta (NPT +9.45 m aprox.). Completa el pórtico sísmico 3D de la 3.ª planta y sirve de eje de apoyo intermedio para las correas metálicas.",
    },
    {
      id: "p3-v-borde-e",
      shortLabel: "Amarre met. Este",
      x1: 7.985,
      y1: 1.575,
      x2: 7.985,
      y2: 10.505,
      kind: "main",
      spanM: 8.93,
      label: "Viga metálica de amarre Este (C3–C6–C9 · muro medianero)",
      note: "Viga metálica longitudinal de amarre en el borde Este (x = 7.985 m) uniendo C3–C6–C9 con conexiones rígidas a momento. Permite dar pendiente a la cubierta desde el Este hacia la canaleta Oeste y da rigidez longitudinal a P3 sin usar diagonales.",
    },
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
    { axis: "v", x: 8.88, y1: 6.26, y2: 7.21, text: "0.95 A1", side: "right" },
    { axis: "v", x: 8.88, y1: 7.21, y2: 8.31, text: "1.10 (4p)", side: "right" },
    { axis: "v", x: 8.88, y1: 8.31, y2: 9.35, text: "1.04 A2", side: "right" },
    { axis: "v", x: 8.88, y1: 9.44, y2: 11.41, text: "1.97", side: "right" },

    // Cotas interiores de escalera en L (doble abanico, ancho 0.95 m)
    { axis: "v", x: 5.20, y1: 6.26, y2: 7.21, text: "0.95", side: "right" },
    { axis: "h", y: 7.11, x1: 5.12, x2: 6.99, text: "1.87 (7p)", side: "top" },
    { axis: "h", y: 7.75, x1: 6.99, x2: 7.94, text: "0.95", side: "top" },
  ],

  notes: [
    {
      title: "Pilares/cubierta metálica y terraza abierta (muros E y S)",
      tone: "info",
      items: [
        { label: "Alturas y cargas P3", text: "NPT +6.35 m · libre 3.00–3.20 m. Piso steel deck/Gym + muros completos E/S de bloque 9 cm + baranda N/NO/O: ~58 ton servicio; cubierta metálica: ~9 ton (~115 kg/m²)." },
        { label: "Pórticos rígidos (sin diagonales)", text: "Pórticos IPE 140–160 o cercha liviana + correas G 100–125 mm cada 1.00–1.20 m; amarrar Y1–Y2–Y3 con vigas longitudinales N–S (sismo/viento)." },
        { label: "Alineación y anclaje bloque", text: "Alineadas M1' (y = 1.575), M1b (y = 4.65), M2 (y = 6.305) y M3' (y = 10.505) a plomo sobre P2 (más C3b en muro Este). Muros completos solo en Este y Sur; anclar baranda perimetral de N/NO/O (h = 1.05 m) al borde de losa y pilares metálicos." },
      ],
    },
    {
      title: "Piso steel deck, gimnasio y fiestas (vibración y confort)",
      tone: "warn",
      items: [
        { label: "Losa steel deck (350–400 kg/m²)", text: "Plancha galvanizada acanalada calibre 20 (0.90 mm), viguetas cada 1.50–1.80 m con rigidez L/480 (protege muros de bloque en P2), conectores de cortante (studs/topes soldados a vigas) y hormigón de 10–12 cm (f'c ≥ 210 kg/cm²) con malla electrosoldada elevada en separadores y apuntalado temporal al fundir." },
        { label: "Aforo social / fiestas", text: "Óptimo 40–50 personas; tope práctico 70–80 (sujeto a calicata de zapatas en P1, especialmente C5). Evitar aglomerar gente en volados Norte (1.07 m) y Sur (0.95 m) y considerar escalera única de 0.95 m." },
        { label: "Control de vibración", text: "Bajo zona de pesas libres, cerrar viguetas a 0.50–0.60 m y colocar piso de caucho de 15–20 mm para absorber impactos y aislar dormitorios de P2." },
        { label: "Distribución de equipos", text: "Concentrar racks y discos pesados sobre los ejes metálicos (Y1, y = 4.65, eje central) y no sobre el volado Norte de 1.07 m." },
        { label: "Calor y ruido de lluvia", text: "Usar panel sándwich termoacústico (30–50 mm) en vez de plancha simple para aislar sol del mediodía y ruido en Guayaquil." },
      ],
    },
    {
      title: "Escalera, sanitario y drenaje pluvial",
      tone: "ok",
      items: [
        { label: "Hueco en L y baranda", text: "4.00 m² de llegada libre al Oeste (x = 6.99) hacia la Sala social sin chocar con la cocineta. Baranda perimetral ≥ 0.95 m." },
        { label: "Cocineta y futuro ½ baño", text: "Zona punteada SO alineada al baño compartido de P2; cocineta SE requiere agua y bajante alineada con el eje inferior." },
        { label: "Drenaje pluvial", text: "Pendiente de cubierta desde el muro Este hacia canaleta Oeste apoyada en la viga de amarre, con bajante hacia el patio Oeste." },
      ],
    },
  ],
};
