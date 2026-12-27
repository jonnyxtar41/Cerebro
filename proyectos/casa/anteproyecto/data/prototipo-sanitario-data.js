/**
 * Datos modulares del Plano Hidrosanitario Propuesto (3 plantas: P1, P2, P3).
 * Diseñado sobre la geometría real del prototipo (prototipo-p1/p2/p3-data.js),
 * reutilizando la infraestructura existente confirmada (MED, CR-1, CR-2, CR-P1, CR-P2,
 * Lavadero SO y Rejilla Patio Sur) y alineando 4 ductos húmedos + 3 bajantes pluviales.
 *
 * Redes válidas:
 *   - "potable"    → Agua potable fría (azul #0284c7)
 *   - "hotwater"   → Agua caliente CPVC/PPR (rojo #ef4444)
 *   - "greywater"  → Aguas grises / jabonosas (verde azulado #0d9488)
 *   - "blackwater" → Aguas negras / fecales (ámbar/café #b45309)
 *   - "stormwater" → Aguas lluvias independientes (índigo #6366f1)
 *
 * Estados:
 *   - "existente"  → Elemento existente conservado/reutilizado
 *   - "propuesto"  → Nuevo trazado propuesto del anteproyecto
 *   - "previsto"   → Reserva futura punteada (ej. ½ baño P3)
 */
window.CasaPlan = window.CasaPlan || {};
window.CasaPlan.PROTOTIPO_SANITARIO_DATA = {
  meta: {
    titulo: "Plano Hidrosanitario Propuesto — 3 Plantas",
    normaRef: "Trazado coordinado sobre 4 ductos húmedos y 3 bajantes pluviales",
    updatedAt: "2026-12-23",
    routingLabels: {
      subterraneo: "Bajo piso / contrapiso",
      empotrado: "Empotrado en muro",
      "cielo-raso": "Colgado en cielo raso",
      mocheta: "En mocheta / ducto vertical",
      exterior: "Exterior visto / canaleta",
    },
    fixtureHeights: [
      { item: "Inodoro (salida AP)", height: "0.20 m" },
      { item: "Llave de corte baño", height: "0.40 m" },
      { item: "Lavamanos / Fregadero", height: "0.55–0.60 m" },
      { item: "Lavadero exterior SO", height: "0.90 m" },
      { item: "Lavadora (toma y des.)", height: "1.00–1.10 m" },
      { item: "Mezcladora de ducha", height: "1.10 m" },
      { item: "Calefón exterior", height: "1.45 m" },
      { item: "Regadera / rociador", height: "2.05–2.10 m" },
    ],
  },

  p1: {
    subtitle: "Red potable + cisterna + calefón · Colector existente CR-P2→CR-P1→CR-1→CR-2 · 4 ductos verticales · 3 bajantes pluviales",
    kpis: [
      { val: "4 ductos", lbl: "DH-O · C · SE · SO" },
      { val: "4 cajas", lbl: "Reutilizadas" },
      { val: "3 bajantes", lbl: "Pluviales indep." },
    ],

    pipes: [
      // --- AGUA POTABLE FRÍA ---
      {
        id: "p1-ap-acometida",
        network: "potable",
        routing: "subterraneo",
        name: "Acometida pública a medidor",
        diameter: "Ø 3/4\" (25 mm)",
        material: "PVC presión",
        status: "existente",
        points: [
          [1.58, -0.62],
          [1.58, -0.15],
        ],
        label: { text: "Acometida Ø 3/4\"", x: 2.15, y: -0.45 },
        note: "Ingreso existente desde red pública en vereda Norte hacia medidor (MED). Proteger la caja al paso vehicular del portón en L.",
      },
      {
        id: "p1-ap-troncal",
        network: "potable",
        routing: "subterraneo",
        name: "Troncal agua fría — MED → Llave general",
        diameter: "Ø 3/4\" (25 mm)",
        material: "PVC presión",
        status: "existente",
        points: [
          [1.58, -0.15],
          [1.58, 6.02],
        ],
        label: { text: "AP Ø 3/4\" (bajo cochera)", x: 1.78, y: 3.10, rotate: -90 },
        note: "Tubería existente bajo el nuevo acceso de cochera. Proteger con funda/ducto de refuerzo o losa armada antes de tráfico vehicular.",
      },
      {
        id: "p1-ap-alimenta-cis",
        network: "potable",
        routing: "subterraneo",
        name: "Alimentación a cisterna subterránea",
        diameter: "Ø 3/4\" (25 mm)",
        material: "PVC presión",
        status: "propuesto",
        points: [
          [1.58, 6.02],
          [1.58, 11.45],
          [5.55, 11.45],
        ],
        label: { text: "AP Ø 3/4\" → Cisterna", x: 3.60, y: 11.62 },
        note: "Desde la llave de paso general (LL-G) alimenta la cisterna de ~2.5 m³ en Patio Sur, con derivación bypass directo para emergencias.",
      },
      {
        id: "p1-ap-impulsion-o",
        network: "potable",
        routing: "subterraneo",
        name: "Impulsión presurizada → DH-O y Calefón",
        diameter: "Ø 3/4\" (25 mm)",
        material: "PVC / PPR presión",
        status: "propuesto",
        points: [
          [5.55, 11.45],
          [5.55, 10.62],
          [1.94, 10.62],
          [1.94, 9.35],
          [2.28, 9.35],
          [2.28, 7.68],
        ],
        branches: [
          [[1.94, 10.15], [3.15, 10.15]],
        ],
        label: { text: "Presión Ø 3/4\" → MP-1", x: 1.78, y: 8.65, rotate: -90 },
        note: "Sube presión desde bomba de cisterna hacia cocina (fregadero), calefón exterior (CAL) y montante MP-1 en ducto DH-O (x=2.28, y=7.68). En pared solo suben derivaciones verticales.",
      },
      {
        id: "p1-ap-impulsion-c",
        network: "potable",
        routing: "subterraneo",
        name: "Impulsión presurizada → DH-C y Baño Social",
        diameter: "Ø 3/4\" (25 mm)",
        material: "PVC / PPR presión",
        status: "propuesto",
        points: [
          [5.55, 11.45],
          [5.55, 10.62],
          [5.20, 10.62],
          [5.20, 6.06],
        ],
        branches: [
          [[5.20, 7.49], [6.61, 7.49]],
          [[6.32, 7.49], [6.32, 7.98]],
        ],
        label: { text: "AP Ø 3/4\" → MP-2", x: 5.02, y: 8.95, rotate: -90 },
        note: "Alimenta el baño social bajo escalera (lavamanos e inodoro Ø 1/2\") y sube por montante MP-2 (Ø 3/4\") en DH-C hacia Baño Principal P2.",
      },
      {
        id: "p1-ap-impulsion-se",
        network: "potable",
        routing: "subterraneo",
        name: "Impulsión → Lavadora y Montante DH-SE",
        diameter: "Ø 1/2\"–3/4\"",
        material: "PVC / PPR presión",
        status: "propuesto",
        points: [
          [5.55, 11.45],
          [7.55, 11.45],
          [7.55, 11.20],
          [7.82, 11.20],
          [7.82, 10.58],
        ],
        label: { text: "AP Ø 1/2\" → MP-3", x: 6.65, y: 11.62 },
        note: "Conecta la lavadora exterior en Patio SE y sube por montante MP-3 en columna C9 hacia la cocineta de 3.ª planta.",
      },
      {
        id: "p1-ap-ramal-lavadero",
        network: "potable",
        routing: "subterraneo",
        name: "Ramal agua fría → Lavadero SO",
        diameter: "Ø 1/2\" (20 mm)",
        material: "PVC presión",
        status: "propuesto",
        points: [
          [1.58, 11.45],
          [0.57, 11.45],
          [0.57, 11.40],
        ],
        label: { text: "Ø 1/2\"", x: 1.05, y: 11.62 },
        note: "Ramal corto de agua fría hacia el lavadero exterior en esquina Suroeste.",
      },

      // --- AGUA CALIENTE (CPVC / PPR) ---
      {
        id: "p1-ac-cocina",
        network: "hotwater",
        routing: "empotrado",
        name: "Agua caliente — Calefón → Cocina P1",
        diameter: "Ø 1/2\" (20 mm)",
        material: "CPVC / PPR térmico",
        status: "propuesto",
        points: [
          [1.94, 9.35],
          [2.45, 9.35],
          [2.45, 10.15],
          [3.15, 10.15],
        ],
        label: { text: "AC Ø 1/2\"", x: 2.86, y: 9.75 },
        note: "Ramal aislado empotrado en respaldo/muro húmedo de 15 cm (sin rozar horizontalmente el bloque de 9 cm) desde el calefón (CAL) al fregadero P1.",
      },
      {
        id: "p1-ac-montante-o",
        network: "hotwater",
        routing: "mocheta",
        name: "Agua caliente — Calefón → DH-O (MC-1)",
        diameter: "Ø 1/2\" (20 mm)",
        material: "CPVC / PPR térmico",
        status: "propuesto",
        points: [
          [1.94, 9.35],
          [1.94, 7.68],
          [2.28, 7.68],
        ],
        label: { text: "AC → MC-1", x: 1.78, y: 8.40, rotate: -90 },
        note: "Sube agua caliente por el ducto/mocheta DH-O hacia el Baño Compartido de 2.ª planta.",
      },
      {
        id: "p1-ac-transfer-c",
        network: "hotwater",
        routing: "subterraneo",
        name: "Agua caliente — Calefón → DH-C (MC-2)",
        diameter: "Ø 1/2\" (20 mm)",
        material: "CPVC / PPR térmico",
        status: "propuesto",
        points: [
          [1.94, 9.35],
          [1.94, 10.35],
          [5.30, 10.35],
          [5.30, 6.06],
          [5.20, 6.06],
        ],
        label: { text: "AC Ø 1/2\" → MC-2", x: 3.90, y: 10.22 },
        note: "Alimenta en agua caliente (bajo piso aislado térmicamente) el montante MC-2 en DH-C hacia el Baño Principal (en suite) de 2.ª planta.",
      },

      // --- AGUAS GRISES / JABONOSAS ---
      {
        id: "p1-ag-cocina-tg",
        network: "greywater",
        routing: "subterraneo",
        name: "Desagüe cocina → Trampa de grasa TG-1",
        diameter: "Ø 2\" (50 mm)",
        material: "PVC sanitario · S = 2%",
        status: "propuesto",
        points: [
          [3.15, 10.15],
          [3.15, 10.90],
          [2.25, 10.90],
        ],
        label: { text: "AG Ø 2\" · S=2%", x: 2.75, y: 10.76 },
        note: "Conduce el agua jabonosa y con grasa del fregadero hacia la trampa de grasa exterior TG-1 para evitar obstrucciones en el colector.",
      },
      {
        id: "p1-ag-tg-crp2",
        network: "greywater",
        routing: "subterraneo",
        name: "Salida trampa de grasa TG-1 → CR-P2",
        diameter: "Ø 2\" (50 mm)",
        material: "PVC sanitario · S = 2%",
        status: "propuesto",
        points: [
          [2.25, 10.90],
          [1.50, 10.90],
        ],
        note: "Agua pre-tratada desde trampa de grasa TG-1 descargando en caja de registro existente CR-P2.",
      },
      {
        id: "p1-ag-lavadero",
        network: "greywater",
        routing: "subterraneo",
        name: "Desagüe lavadero SO → CR-P2",
        diameter: "Ø 2\" (50 mm)",
        material: "PVC sanitario · S = 2%",
        status: "existente",
        points: [
          [0.57, 11.40],
          [1.20, 11.40],
          [1.50, 10.90],
        ],
        label: { text: "AG Ø 2\"", x: 0.88, y: 11.24 },
        note: "Reutiliza la descarga existente del lavadero hacia la caja de registro CR-P2.",
      },
      {
        id: "p1-ag-sur-colector",
        network: "greywater",
        routing: "subterraneo",
        name: "Colector Patio Sur: DH-SE + Lavadora + RP → CR-P2",
        diameter: "Ø 3\" (75 mm)",
        material: "PVC sanitario · S = 1.5–2%",
        status: "propuesto",
        points: [
          [7.82, 10.58],
          [7.82, 11.20],
          [7.55, 11.20],
          [3.90, 11.25],
          [1.50, 11.25],
          [1.50, 10.90],
        ],
        label: { text: "AG Ø 3\" · S=2% (Patio Sur)", x: 5.75, y: 11.11 },
        note: "Recibe la bajante BG-3 de cocineta P3 (en DH-SE), la lavadora exterior P1 y la rejilla existente del patio Sur (RP), descargando en CR-P2.",
      },
      {
        id: "p1-ag-bano-social",
        network: "greywater",
        routing: "subterraneo",
        name: "Aguas grises Baño Social → Ramal DH-C",
        diameter: "Ø 2\" (50 mm)",
        material: "PVC sanitario · S = 2%",
        status: "propuesto",
        points: [
          [6.61, 7.49],
          [6.68, 8.12],
          [6.02, 7.35],
        ],
        label: { text: "AG Ø 2\"", x: 6.82, y: 7.78, rotate: -90 },
        note: "Lavamanos bajo escalera (con codo corto en mocheta de 15 cm) y rejilla de piso se unen bajo piso en 'Y' a 45° hacia el ramal sanitario de DH-C rumbo a CR-P1.",
      },

      // --- AGUAS NEGRAS / COLECTOR PRINCIPAL ---
      {
        id: "p1-an-dh-c-crp1",
        network: "blackwater",
        routing: "subterraneo",
        name: "Colector DH-C + Baño Social → CR-P1",
        diameter: "Ø 4\" (110 mm)",
        material: "PVC sanitario · S = 2%",
        status: "propuesto",
        points: [
          [5.20, 6.06],
          [5.20, 7.35],
          [1.45, 7.35],
        ],
        branches: [
          [[6.32, 7.98], [6.32, 7.35], [5.20, 7.35]],
        ],
        label: { text: "AN Ø 4\" · S=2%", x: 3.35, y: 7.21 },
        note: "Recibe en base de columna C5 (con tapón de limpieza TL-1) la bajante BN-2 del baño principal P2 y el inodoro del baño social P1 (Y a 45°), cruzando bajo piso directo a CR-P1.",
      },
      {
        id: "p1-an-dh-o-crp1",
        network: "blackwater",
        routing: "mocheta",
        name: "Descarga bajante DH-O → CR-P1",
        diameter: "Ø 4\" (110 mm)",
        material: "PVC sanitario · S = 2%",
        status: "propuesto",
        points: [
          [2.28, 7.68],
          [1.45, 7.68],
          [1.45, 7.35],
        ],
        note: "Cae en la esquina NO interior de la Cocina (mocheta liviana forrada, bajo inodoro P2, nunca picando bloque de 9 cm) y entra directo en CR-P1.",
      },
      {
        id: "p1-an-dh-so-crp2",
        network: "blackwater",
        routing: "subterraneo",
        name: "Previsión descarga DH-SO → CR-P2",
        diameter: "Ø 4\" (110 mm)",
        material: "PVC sanitario · S = 2%",
        status: "previsto",
        points: [
          [0.96, 11.32],
          [0.96, 10.90],
          [1.50, 10.90],
        ],
        note: "Conexión futura prevista (0.68 m) para el eventual ½ baño en 3.ª planta, dejando tapón hermético en CR-P2.",
      },
      {
        id: "p1-an-crp2-crp1",
        network: "blackwater",
        routing: "subterraneo",
        name: "Colector patio CR-P2 → CR-P1",
        diameter: "Ø 4\" (110 mm)",
        material: "PVC sanitario · S = 1.5–2%",
        status: "existente",
        points: [
          [1.50, 10.90],
          [1.45, 7.35],
        ],
        label: { text: "Colector Ø 4\" · S=2%", x: 1.28, y: 9.15, rotate: -90 },
        note: "Tramo existente reutilizado bajo patio Oeste. Conectar también futura descarga DH-SO y verificar pendiente libre de obstrucciones.",
      },
      {
        id: "p1-an-crp1-cr1",
        network: "blackwater",
        routing: "subterraneo",
        name: "Colector principal CR-P1 → CR-1",
        diameter: "Ø 4\" (110 mm)",
        material: "PVC sanitario · S = 2%",
        status: "existente",
        points: [
          [1.45, 7.35],
          [1.15, 7.35],
          [1.15, -0.15],
        ],
        label: { text: "AN Ø 4\" · S=2% (bajo cochera)", x: 0.99, y: 4.10, rotate: -90 },
        note: "Colector principal existente. OJO: al pasar bajo la cochera nueva, proteger con encamado de hormigón/grava y verificar tapa reforzada en CR-1.",
      },
      {
        id: "p1-an-cr1-red",
        network: "blackwater",
        routing: "subterraneo",
        name: "Salida exterior CR-1 → CR-2 → Red pública",
        diameter: "Ø 4\"–6\" (110–160 mm)",
        material: "PVC sanitario",
        status: "existente",
        points: [
          [1.15, -0.15],
          [0.08, 0.15],
          [-0.45, 0.15],
        ],
        label: { text: "Red pública Ø 4\"–6\"", x: 0.62, y: -0.26 },
        note: "Enlace entre cajas circulares exteriores existentes hacia alcantarillado municipal.",
      },

      // --- AGUAS LLUVIAS INDEPENDIENTES ---
      {
        id: "p1-all-bp1",
        network: "stormwater",
        routing: "exterior",
        name: "Salida pluvial BP-1 → Cuneta calle Oeste",
        diameter: "Ø 3\" (75 mm)",
        material: "PVC lluvia · S = 2%",
        status: "propuesto",
        points: [
          [0.92, 2.08],
          [0.92, 1.65],
          [0.14, 1.65],
          [-0.35, 1.65],
        ],
        label: { text: "ALL Ø 3\"", x: 0.50, y: 1.50 },
        note: "Recibe el agua lluvia de la zona NO de cubierta P3 y el sumidero del balcón NO P2; sale junto a P-O0 directo a la cuneta Oeste (separada de aguas negras).",
      },
      {
        id: "p1-all-bp2",
        network: "stormwater",
        routing: "exterior",
        name: "Salida pluvial BP-2 → Cuneta calle Oeste",
        diameter: "Ø 3\" (75 mm)",
        material: "PVC lluvia · S = 2%",
        status: "propuesto",
        points: [
          [0.92, 6.22],
          [0.92, 6.30],
          [0.14, 6.30],
          [-0.35, 6.30],
        ],
        label: { text: "ALL Ø 3\"", x: 0.52, y: 6.46 },
        note: "Corre adosada al pórtico Y2 (entre M2 y P-O2) hasta la cuneta municipal Oeste.",
      },
      {
        id: "p1-all-bp3",
        network: "stormwater",
        routing: "exterior",
        name: "Salida pluvial BP-3 → Cuneta calle Oeste",
        diameter: "Ø 3\" (75 mm)",
        material: "PVC lluvia · S = 2%",
        status: "propuesto",
        points: [
          [0.92, 10.42],
          [0.92, 10.50],
          [0.14, 10.50],
          [-0.35, 10.50],
        ],
        label: { text: "ALL Ø 3\"", x: 0.52, y: 10.66 },
        note: "Corre adosada al pórtico Y3 (entre M3' y P-O3) hasta la cuneta municipal Oeste.",
      },
    ],

    wetWalls: [
      {
        id: "p1-ww-cocina",
        x: 2.10, y: 10.31, w: 2.93, h: 0.15,
        label: "Muro húmedo 15 cm · Cocina",
        shortLabel: "15 cm",
        note: "Respaldo sanitario de 15 cm tras el mesón Sur para alojar AP/AC Ø 1/2\" y codo Ø 2\" del fregadero sin rozar horizontalmente el bloque de 9 cm.",
      },
      {
        id: "p1-ww-bano-soc",
        x: 5.95, y: 7.30, w: 0.95, h: 0.15,
        label: "Mocheta 15 cm · Baño Social",
        shortLabel: "15 cm",
        note: "Engrosamiento local de 15 cm tras el lavamanos bajo escalera para ocultar AP Ø 1/2\" y descarga Ø 2\" sin debilitar el tabique de 9 cm.",
      },
    ],

    nodes: [
      { id: "p1-n-med", kind: "meter", x: 1.58, y: -0.15, code: "MED", name: "Medidor / caja de agua potable", diameter: "Ø 3/4\"", status: "existente", note: "Ubicación confirmada afuera al Norte. Instalar tapa metálica reforzada por proximidad al giro de cochera." },
      { id: "p1-n-cr1", kind: "manhole", x: 1.15, y: -0.15, code: "CR-1", name: "Caja de registro exterior CR-1", diameter: "Circular", status: "existente", note: "Recibe el colector principal CR-P1 y deriva hacia CR-2." },
      { id: "p1-n-cr2", kind: "manhole", x: 0.08, y: 0.15, code: "CR-2", name: "Caja de registro exterior CR-2", diameter: "Circular", status: "existente", note: "Última inspección antes de conectar a la red municipal de alcantarillado." },
      { id: "p1-n-crp1", kind: "manhole-square", x: 1.45, y: 7.35, code: "CR-P1", name: "Caja de registro patio CR-P1", diameter: "Cuadrada", status: "existente", note: "Nodo maestro: recibe DH-O, DH-C (con Baño Social) y colector desde CR-P2. Mantener libre y registrable (revisar si amplías comedor)." },
      { id: "p1-n-crp2", kind: "manhole-square", x: 1.50, y: 10.90, code: "CR-P2", name: "Caja de registro patio CR-P2", diameter: "Cuadrada", status: "existente", note: "Recibe TG-1 (cocina), lavadero SO, colector Patio Sur (DH-SE + lavadora + RP) y previsión DH-SO." },
      { id: "p1-n-llg", kind: "valve", x: 1.58, y: 6.02, code: "LL-G", name: "Llave de paso general + válvula check", diameter: "Ø 3/4\"", heightM: "h: 0.35 m (caja)", status: "propuesto", note: "Corrige la falta de corte interior actual. Ubicada en patio Oeste accesible tras la cochera, en caja con tapa." },
      { id: "p1-n-cis", kind: "cistern", x: 5.55, y: 11.45, code: "CIS", name: "Cisterna subterránea (~2.5 m³) + bomba", diameter: "2.5 m³ · 1/2–1 HP", status: "propuesto", note: "Sugerida en Patio Sur (a >3.9 m de CR-P2/CR-P1 para higiene). Garantiza presión constante en 2.ª y 3.ª planta, con flotador y bypass directo." },
      { id: "p1-n-cal", kind: "heater", x: 1.94, y: 9.35, code: "CAL", name: "Calefón exterior ventilado", diameter: "AC Ø 1/2\"", heightM: "h: 1.45 m", status: "propuesto", note: "Instalado en pared exterior Oeste de la cocina (aireado hacia el patio). Alimenta agua caliente a Cocina P1 y ambos baños de P2." },
      { id: "p1-n-tg1", kind: "grease-trap", x: 2.25, y: 10.90, code: "TG-1", name: "Trampa de grasa exterior", diameter: "60×40 cm", status: "propuesto", note: "Intercala el desagüe de cocina antes de CR-P2 para retener aceites y sólidos." },
      { id: "p1-n-tl1", kind: "cleanout", x: 5.20, y: 6.45, code: "TL-1", name: "Tapón de limpieza base DH-C", diameter: "Ø 4\"", status: "propuesto", note: "Registro roscado en la base de la bajante BN-2 (adosada a columna C5) para sondeo y mantenimiento sin picar piso." },

      // Ductos verticales (llegan desde P2/P3)
      { id: "p1-n-dho", kind: "stack-down", x: 2.28, y: 7.68, code: "DH-O", name: "Ducto húmedo Oeste (llega de P2)", diameter: "BN 4\" · BG 2–3\" · AP/AC", status: "propuesto", note: "Cae en esquina NO interior de la Cocina (mocheta liviana forrada, bajo inodoro P2). Descarga directo a CR-P1." },
      { id: "p1-n-dhc", kind: "stack-down", x: 5.20, y: 6.06, code: "DH-C", name: "Ducto húmedo Central (llega de P2)", diameter: "BN 4\" · BG 2–3\" · AP/AC", status: "propuesto", note: "Mocheta acústica adosada a C5 (fuera del hueco de escalera). Recibe Baño Principal P2 y se une al Baño Social en P1." },
      { id: "p1-n-dhse", kind: "stack-down", x: 7.82, y: 10.58, code: "DH-SE", name: "Ducto húmedo SE (llega de P3)", diameter: "BG 2\" · AP 1/2\"", status: "propuesto", note: "Pegado a columna C9 por fuera del muro Sur; descarga cocineta P3 hacia colector Patio Sur." },
      { id: "p1-n-dhso", kind: "stack-down", x: 0.96, y: 11.32, code: "DH-SO", name: "Ducto reserva SO (futuro ½ baño P3)", diameter: "BN 4\" prev.", status: "previsto", note: "Previsión vertical en patio SO a 0.68 m de CR-P2; dejar tapón roscado listo en piso." },

      // Bajantes pluviales independientes
      { id: "p1-n-bp1", kind: "stack-down", x: 0.92, y: 2.08, code: "BP-1", name: "Bajante pluvial BP-1 (llega de P2/P3)", diameter: "Ø 3\" PVC", status: "propuesto", note: "Baja junto a M1 y descarga a la cuneta Oeste junto al pilar P-O0." },
      { id: "p1-n-bp2", kind: "stack-down", x: 0.92, y: 6.22, code: "BP-2", name: "Bajante pluvial BP-2 (llega de P3)", diameter: "Ø 3\" PVC", status: "propuesto", note: "Baja junto a M2 y cruza bajo pórtico Y2 hasta la cuneta Oeste (P-O2)." },
      { id: "p1-n-bp3", kind: "stack-down", x: 0.92, y: 10.42, code: "BP-3", name: "Bajante pluvial BP-3 (llega de P3)", diameter: "Ø 3\" PVC", status: "propuesto", note: "Baja junto a M3' y cruza bajo pórtico Y3 hasta la cuneta Oeste (P-O3)." },

      // Aparatos y sumideros P1
      { id: "p1-n-freg", kind: "trap", x: 3.15, y: 10.15, code: "SF", name: "Fregadero cocina P1", diameter: "AP/AC 1/2\" · AG 2\"", heightM: "h: 0.55–0.60 m", status: "propuesto", note: "Nuevo fregadero en mesón Sur con sifón y salida directa hacia trampa de grasa TG-1." },
      { id: "p1-n-wc-soc", kind: "wc-point", x: 6.32, y: 7.98, code: "WC", name: "Inodoro Baño Social", diameter: "AP 1/2\" · AN 4\"", heightM: "h: 0.20 m", status: "propuesto", note: "Bajo la escalera en L. Empalma por 'Y' a 45° al ramal Ø 4\" que sale de DH-C." },
      { id: "p1-n-lav-soc", kind: "trap", x: 6.61, y: 7.49, code: "SL", name: "Lavamanos Baño Social", diameter: "AP 1/2\" · AG 2\"", heightM: "h: 0.55 m", status: "propuesto", note: "Ubicado bajo la rampa ascendente de la escalera con sifón hacia rejilla/ramal." },
      { id: "p1-n-rej-soc", kind: "drain", x: 6.68, y: 8.12, code: "RP", name: "Rejilla piso Baño Social", diameter: "Ø 2\" sifón", status: "propuesto", note: "Rejilla antiolores para lavado/mantenimiento del baño social." },
      { id: "p1-n-lavadero", kind: "laundry", x: 0.57, y: 11.40, code: "LAV", name: "Lavadero exterior SO", diameter: "AP 1/2\" · AG 2\"", heightM: "h: 0.90 m", status: "existente", note: "Conservado en esquina Suroeste del patio, conectado a CR-P2." },
      { id: "p1-n-lavadora", kind: "washer", x: 7.55, y: 11.20, code: "LVD", name: "Lavadora exterior SE", diameter: "AP 1/2\" · AG 2\"", heightM: "h: 1.05 m", status: "propuesto", note: "Punto de agua fría + desagüe con sifón de pie conectado al colector de Patio Sur." },
      { id: "p1-n-rp-sur", kind: "patio-drain", x: 3.90, y: 11.25, code: "RS", name: "Rejilla Patio Sur", diameter: "Ø 2\"–3\"", status: "existente", note: "Sumidero existente en el retiro Sur; enlaza con colector hacia CR-P2." },
    ],

    summaryRows: [
      { id: "p1-n-med", name: "Medidor / Acometida", spec: "Ø 3/4\"", net: "Potable" },
      { id: "p1-n-llg", name: "Llave general + check", spec: "Ø 3/4\"", net: "Potable" },
      { id: "p1-n-cis", name: "Cisterna + bomba", spec: "2.5 m³", net: "Potable" },
      { id: "p1-n-cal", name: "Calefón exterior", spec: "Ø 1/2\"", net: "Caliente" },
      { id: "p1-n-tg1", name: "Trampa de grasa TG-1", spec: "60×40 cm", net: "Grises" },
      { id: "p1-n-dho", name: "Ducto DH-O", spec: "BN 4\" · BG", net: "Ducto" },
      { id: "p1-n-dhc", name: "Ducto DH-C (C5)", spec: "BN 4\" · BG", net: "Ducto" },
      { id: "p1-n-dhse", name: "Ducto DH-SE (C9)", spec: "BG 2\" · AP", net: "Ducto" },
      { id: "p1-n-dhso", name: "Reserva DH-SO", spec: "BN 4\" prev.", net: "Previsto" },
      { id: "p1-n-crp1", name: "Caja patio CR-P1", spec: "Cuadrada", net: "Negras" },
      { id: "p1-n-crp2", name: "Caja patio CR-P2", spec: "Cuadrada", net: "Negras" },
      { id: "p1-n-bp1", name: "Bajante pluvial BP-1", spec: "Ø 3\"", net: "Lluvias" },
      { id: "p1-n-bp2", name: "Bajante pluvial BP-2", spec: "Ø 3\"", net: "Lluvias" },
      { id: "p1-n-bp3", name: "Bajante pluvial BP-3", spec: "Ø 3\"", net: "Lluvias" },
    ],

    notes: [
      "Proteger troncal AP (Ø 3/4\") y colector AN (Ø 4\") bajo la nueva cochera con funda/encamado antes de fundir losa.",
      "Si apruebas ampliar el Comedor hasta x = 0.855, reubicar CR-P1 hacia el patio libre (ej. x = 0.45, y = 7.35) antes de fundir el piso.",
      "La cisterna (~2.5 m³) en Patio Sur queda separada >3.9 m de CR-P1/CR-P2 y asegura presión estable hasta la 3.ª planta.",
      "Los 3 bajantes pluviales (BP-1, BP-2, BP-3) descargan directo a cuneta Oeste sin mezclarse con la red de aguas negras.",
      "Usar codos de 45° / 'Y' sanitarias y tapón de limpieza TL-1 en base de DH-C para mantenimiento fácil sin picar pisos.",
    ],
  },

  p2: {
    subtitle: "Baño Compartido → DH-O · Baño Principal (en suite) → DH-C + extracción · Paso DH-SE/DH-SO · Sumidero Balcón NO → BP-1",
    kpis: [
      { val: "2 baños", lbl: "Completos en P2" },
      { val: "2 ductos", lbl: "DH-O · DH-C" },
      { val: "Ø 2\" vent.", lbl: "Desplazada a muro O" },
    ],

    pipes: [
      // --- AGUA POTABLE FRÍA ---
      {
        id: "p2-ap-compartido",
        network: "potable",
        routing: "empotrado",
        name: "Distribución AP — Baño Compartido",
        diameter: "Ø 3/4\" → 1/2\"",
        material: "PVC / PPR presión",
        status: "propuesto",
        points: [
          [1.38, 7.68],
          [3.20, 7.68],
          [3.20, 7.54],
        ],
        branches: [
          [[1.38, 7.68], [1.38, 7.08]],
          [[2.28, 7.68], [2.28, 7.47]],
        ],
        label: { text: "AP Ø 1/2\"", x: 2.82, y: 7.86 },
        note: "Sale de montante MP-1 en DH-O empotrada en línea recta por la pared húmeda única de 15 cm (Sur), alimentando ducha Oeste, inodoro centro y lavamanos Este, con llave de paso independiente del baño.",
      },
      {
        id: "p2-ap-principal",
        network: "potable",
        routing: "empotrado",
        name: "Distribución AP — Baño Principal",
        diameter: "Ø 3/4\" → 1/2\"",
        material: "PVC / PPR presión",
        status: "propuesto",
        points: [
          [5.20, 6.06],
          [7.49, 6.06],
          [7.49, 5.80],
        ],
        branches: [
          [[5.57, 6.06], [5.57, 5.83]],
          [[6.48, 6.06], [6.48, 5.90]],
        ],
        label: { text: "AP Ø 1/2\" (llave corte)", x: 6.60, y: 6.26 },
        note: "Desde montante MP-2 en DH-C recorre en línea recta empotrada en la pared húmeda de 15 cm (Sur del baño principal) alimentando inodoro Oeste, lavamanos centro y tina/ducha Este.",
      },

      // --- AGUA CALIENTE ---
      {
        id: "p2-ac-compartido",
        network: "hotwater",
        routing: "empotrado",
        name: "Agua caliente — Baño Compartido",
        diameter: "Ø 1/2\" (20 mm)",
        material: "CPVC / PPR térmico",
        status: "propuesto",
        points: [
          [1.38, 7.08],
          [1.38, 7.58],
          [3.20, 7.58],
          [3.20, 7.54],
        ],
        branches: [
          [[2.28, 7.68], [2.28, 7.58]],
        ],
        label: { text: "AC Ø 1/2\"", x: 1.80, y: 7.48 },
        note: "Desde MC-1 empotrada en la pared húmeda única Sur de 15 cm alimenta en línea recta la ducha Oeste y el lavamanos Este.",
      },
      {
        id: "p2-ac-principal",
        network: "hotwater",
        routing: "empotrado",
        name: "Agua caliente — Baño Principal",
        diameter: "Ø 1/2\" (20 mm)",
        material: "CPVC / PPR térmico",
        status: "propuesto",
        points: [
          [5.20, 6.06],
          [5.20, 5.98],
          [7.49, 5.98],
          [7.49, 5.80],
        ],
        branches: [
          [[6.48, 5.98], [6.48, 5.90]],
        ],
        label: { text: "AC Ø 1/2\"", x: 6.98, y: 5.72 },
        note: "Desde MC-2 empotrada en pared húmeda Sur de 15 cm alimenta en línea recta lavamanos centro y tina/ducha Este.",
      },

      // --- AGUAS GRISES ---
      {
        id: "p2-ag-compartido",
        network: "greywater",
        routing: "cielo-raso",
        name: "Aguas grises — Lavamanos y Ducha → DH-O",
        diameter: "Ø 2\" (50 mm)",
        material: "PVC sanitario · S = 2%",
        status: "propuesto",
        points: [
          [1.38, 7.08],
          [1.38, 7.42],
          [2.28, 7.68],
        ],
        branches: [
          [[3.20, 7.54], [2.28, 7.68]],
        ],
        label: { text: "AG Ø 2\" · S=2%", x: 1.82, y: 7.12 },
        note: "Recoge la ducha Oeste y el lavamanos Este con sifón individual colgada en cielo raso bajo losa P2 convergiendo hacia la bajante BG-1 (Ø 2\"–3\") en DH-O.",
      },
      {
        id: "p2-ag-principal",
        network: "greywater",
        routing: "cielo-raso",
        name: "Aguas grises — Lavamanos y Tina → DH-C",
        diameter: "Ø 2\" (50 mm)",
        material: "PVC sanitario · S = 2%",
        status: "propuesto",
        points: [
          [7.49, 5.80],
          [6.48, 5.90],
          [5.20, 6.06],
        ],
        label: { text: "AG Ø 2\" · S=2%", x: 6.95, y: 5.56 },
        note: "Línea recta E→O colgada en cielo raso sobre P1 (bajo muro Sur del baño principal) recogiendo tina/ducha Este y lavamanos centro hacia la bajante BG-2 en DH-C.",
      },

      // --- AGUAS NEGRAS Y VENTILACIONES ---
      {
        id: "p2-an-compartido",
        network: "blackwater",
        routing: "cielo-raso",
        name: "Inodoro Baño Compartido → DH-O (BN-1)",
        diameter: "Ø 4\" (110 mm)",
        material: "PVC sanitario · S = 2%",
        status: "propuesto",
        points: [
          [2.28, 7.47],
          [2.28, 7.68],
        ],
        note: "Descarga recta y muy corta (0.21 m) en entrepiso/cielo raso directo a la bajante principal BN-1 en DH-O.",
      },
      {
        id: "p2-an-principal",
        network: "blackwater",
        routing: "cielo-raso",
        name: "Inodoro Baño Principal → DH-C (BN-2)",
        diameter: "Ø 4\" (110 mm)",
        material: "PVC sanitario · S = 2%",
        status: "propuesto",
        points: [
          [5.57, 5.83],
          [5.20, 6.06],
        ],
        label: { text: "AN Ø 4\" · S=2%", x: 5.66, y: 6.18 },
        note: "Tramo ultracorto (0.43 m) por entrepiso/cielo raso desde el inodoro Oeste directo a la bajante BN-2 en DH-C (sin atravesar el hueco de escalera).",
      },
      {
        id: "p2-vent-desvio-o",
        network: "blackwater",
        routing: "cielo-raso",
        name: "Desvío ventilación VENT-1 por cielo raso → muro Oeste",
        diameter: "Ø 2\" (50 mm)",
        material: "PVC ventilación",
        status: "propuesto",
        points: [
          [2.28, 7.68],
          [0.96, 7.72],
        ],
        label: { text: "VENT-1 Ø 2\" (en cielo)", x: 1.62, y: 7.90 },
        note: "Evita que el tubo de ventilación salga en medio de la sala de 3.ª planta: se desvía por cielo raso de P2 hasta la pared húmeda Oeste (x=0.96, y=7.72).",
      },

      // --- AGUAS LLUVIAS ---
      {
        id: "p2-all-balcon",
        network: "stormwater",
        routing: "cielo-raso",
        name: "Sumidero Balcón NO → Bajante BP-1",
        diameter: "Ø 2\"–3\"",
        material: "PVC lluvia · S = 2%",
        status: "propuesto",
        points: [
          [1.15, 1.75],
          [0.92, 2.08],
        ],
        note: "Drena el agua lluvia del balcón frontal NO bajo losa/cielo raso directo hacia la bajante pluvial BP-1 (evita charcos sobre la cochera).",
      },
    ],

    wetWalls: [
      {
        id: "p2-ww-bano-princ",
        x: 5.12, y: 6.02, w: 2.82, h: 0.15,
        label: "Pared húmeda 15 cm · Baño Principal",
        shortLabel: "15 cm",
        note: "Tabique liviano con doble perfil (15 cm) para ocultar AP/AC Ø 1/2\" de tina, inodoro y lavamanos y salidas Ø 2\" hacia DH-C.",
      },
      {
        id: "p2-ww-bano-comp-s",
        x: 0.90, y: 7.65, w: 2.79, h: 0.15,
        label: "Pared húmeda 15 cm · Baño Comp. (Sur)",
        shortLabel: "15 cm",
        note: "Pared húmeda única de 15 cm a todo lo largo del baño (2.79 m) que concentra AP/AC de ducha, inodoro y lavamanos, entrada al ducto DH-O y desvío de ventilación V1.",
      },
    ],

    nodes: [
      // Ductos principales
      { id: "p2-n-dho", kind: "shaft", x: 2.28, y: 7.68, code: "DH-O", name: "Ducto húmedo Oeste (BN-1 · BG-1 · MP-1 · MC-1)", diameter: "4\" / 2-3\" / AP / AC", status: "propuesto", note: "Baja directo detrás del inodoro del baño compartido hasta CR-P1 en P1." },
      { id: "p2-n-vent1", kind: "vent", x: 0.96, y: 7.72, code: "V1", name: "Ventilación VENT-1 (sube a P3)", diameter: "Ø 2\" PVC", status: "propuesto", note: "Sube pegada al muro Oeste hasta sobrepasar la cubierta de 3.ª planta." },
      { id: "p2-n-dhc", kind: "shaft", x: 5.20, y: 6.06, code: "DH-C", name: "Ducto húmedo Central (BN-2 · BG-2 · MP-2 · MC-2 + V2/Ext.)", diameter: "4\" / 2-3\" / Extracción", status: "propuesto", note: "Esquina SO del baño principal (junto a C5). Incluye ventilación sanitaria Ø 2\" y ducto extractor de aire del baño sin ventana." },
      { id: "p2-n-dhse", kind: "stack-down", x: 7.82, y: 10.58, code: "DH-SE", name: "Paso vertical DH-SE (viene de cocineta P3)", diameter: "BG 2\" · AP 1/2\"", status: "propuesto", note: "Mocheta compacta pegada a columna C9 en muro Este del Dormitorio 4 (sin afectar paso ni cama)." },
      { id: "p2-n-dhso", kind: "stack-down", x: 0.96, y: 11.32, code: "DH-SO", name: "Paso reserva DH-SO (futuro ½ baño P3)", diameter: "BN 4\" prev.", status: "previsto", note: "Esquina SO del Dormitorio 3, totalmente libre respecto a la cama (inicia en x=1.18)." },

      // Bajantes pluviales de paso
      { id: "p2-n-bp1", kind: "stack-down", x: 0.92, y: 2.08, code: "BP-1", name: "Bajante pluvial BP-1 (recibe balcón NO)", diameter: "Ø 3\" PVC", status: "propuesto", note: "Adosada a columna metálica M1; recibe agua de cubierta P3 y balcón NO." },
      { id: "p2-n-bp2", kind: "stack-down", x: 0.92, y: 6.22, code: "BP-2", name: "Bajante pluvial BP-2 (paso vertical)", diameter: "Ø 3\" PVC", status: "propuesto", note: "Adosada a columna metálica M2 hacia P1." },
      { id: "p2-n-bp3", kind: "stack-down", x: 0.92, y: 10.42, code: "BP-3", name: "Bajante pluvial BP-3 (paso vertical)", diameter: "Ø 3\" PVC", status: "propuesto", note: "Adosada a columna metálica M3' hacia P1." },

      // Aparatos Baño Compartido
      { id: "p2-n-lav-c", kind: "trap", x: 3.20, y: 7.54, code: "SL", name: "Lavamanos Baño Compartido", diameter: "AP/AC 1/2\" · AG 2\"", heightM: "h: 0.55 m", status: "propuesto", note: "Lavamanos con mueble al Este con sifón hacia bajante BG-1 en DH-O." },
      { id: "p2-n-ducha-c", kind: "drain", x: 1.38, y: 7.08, code: "SD", name: "Ducha Baño Compartido", diameter: "AP/AC 1/2\" · AG 2\"", heightM: "llave 1.10 m · regadera 2.05 m", status: "propuesto", note: "Ducha amplia al Oeste con mezcladora en pared húmeda Sur; prever pendiente de piso ≥1.5% y sifón antiolores." },
      { id: "p2-n-wc-c", kind: "wc-point", x: 2.28, y: 7.47, code: "WC", name: "Inodoro Baño Compartido", diameter: "AP 1/2\" · AN 4\"", heightM: "h: 0.20 m", status: "propuesto", note: "Centrado en x = 2.28 justo frente a DH-O para descarga vertical inmediata sin codos innecesarios." },

      // Aparatos Baño Principal
      { id: "p2-n-tina-p", kind: "drain", x: 7.49, y: 5.80, code: "TD", name: "Tina / Ducha Baño Principal", diameter: "AP/AC 1/2\" · AG 2\"", heightM: "llave 1.10 m · regadera 2.05 m", status: "propuesto", note: "Tina/ducha reubicada en el nicho Este (0.95 × 1.88 m) con mezcladora y desagüe en pared húmeda Sur hacia DH-C." },
      { id: "p2-n-wc-p", kind: "wc-point", x: 5.57, y: 5.83, code: "WC", name: "Inodoro Baño Principal", diameter: "AP 1/2\" · AN 4\"", heightM: "h: 0.20 m", status: "propuesto", note: "Inodoro al Oeste junto a DH-C para descarga ultracorta (0.43 m) directo a BN-2." },
      { id: "p2-n-lav-p", kind: "trap", x: 6.48, y: 5.90, code: "SL", name: "Lavamanos Baño Principal", diameter: "AP/AC 1/2\" · AG 2\"", heightM: "h: 0.55 m", status: "propuesto", note: "Lavamanos con mueble al centro en muro Sur del baño en suite." },

      // Sumidero balcón
      { id: "p2-n-balcon", kind: "storm-drain", x: 1.15, y: 1.75, code: "SB", name: "Sumidero Balcón NO", diameter: "Ø 2\"–3\"", status: "propuesto", note: "Desagüe pluvial independiente con rejilla de bronce/inox y pendiente de 1.5% hacia el Oeste." },
    ],

    summaryRows: [
      { id: "p2-n-dho", name: "Ducto DH-O (Comp.)", spec: "4\" + BG + AP/AC", net: "Ducto" },
      { id: "p2-n-dhc", name: "Ducto DH-C (Princ.)", spec: "4\" + Ext.", net: "Ducto" },
      { id: "p2-n-vent1", name: "Ventilación V1 (Oeste)", spec: "Ø 2\"", net: "Negras" },
      { id: "p2-n-wc-c", name: "Inodoro Compartido", spec: "Ø 4\"", net: "Negras" },
      { id: "p2-n-ducha-c", name: "Ducha Compartido", spec: "Ø 2\"", net: "Grises" },
      { id: "p2-n-lav-c", name: "Lavamanos Comp.", spec: "Ø 2\"", net: "Grises" },
      { id: "p2-n-wc-p", name: "Inodoro Principal", spec: "Ø 4\"", net: "Negras" },
      { id: "p2-n-tina-p", name: "Tina / Ducha Princ.", spec: "Ø 2\"", net: "Grises" },
      { id: "p2-n-lav-p", name: "Lavamanos Princ.", spec: "Ø 2\"", net: "Grises" },
      { id: "p2-n-balcon", name: "Sumidero Balcón NO", spec: "Ø 2\"–3\"", net: "Lluvias" },
      { id: "p2-n-dhse", name: "Paso DH-SE (C9)", spec: "BG 2\" · AP", net: "Ducto" },
      { id: "p2-n-dhso", name: "Paso reserva DH-SO", spec: "BN 4\" prev.", net: "Previsto" },
    ],

    notes: [
      "Ambos baños incluyen llave de corte local independiente para aislar reparaciones sin dejar sin agua toda la casa.",
      "El Baño Principal (en suite) no tiene ventana: el ducto DH-C incorpora extracción mecánica forzada (Ø 4\"–6\") hacia cubierta.",
      "La ventilación VENT-1 de DH-O se desvía por el cielo raso de P2 hasta x=0.96 para no invadir la sala abierta de 3.ª planta.",
      "En estructura metálica liviana, prever pases/camisas en vigas o piso falso (15–18 cm) para mantener pendiente de 2% en Ø 4\".",
      "Aislar acústicamente las bajantes BN-1 y BN-2 con lana mineral/foamy para evitar ruido de descargas en P1.",
    ],
  },

  p3: {
    subtitle: "Cocineta SE → DH-SE · Canaleta Oeste cubierta → BP-1/BP-2/BP-3 · Ventilaciones V1/V2 + extracción · Previsión ½ baño → DH-SO",
    kpis: [
      { val: "1 cocineta", lbl: "Descarga DH-SE" },
      { val: "3 bajantes", lbl: "Canaleta Oeste" },
      { val: "½ baño", lbl: "Previsión SO" },
    ],

    pipes: [
      // --- AGUA POTABLE FRÍA ---
      {
        id: "p3-ap-cocineta",
        network: "potable",
        routing: "empotrado",
        name: "Agua fría — Cocineta SE (desde MP-3)",
        diameter: "Ø 1/2\" (20 mm)",
        material: "PVC / PPR presión",
        status: "propuesto",
        points: [
          [7.82, 10.58],
          [7.82, 11.05],
          [7.35, 11.05],
        ],
        label: { text: "AP Ø 1/2\"", x: 7.56, y: 10.88 },
        note: "Alimentación empotrada en respaldo de 15 cm desde el montante MP-3 (presionada por cisterna P1). Colocar llave angular bajo el lavaplatos.",
      },
      {
        id: "p3-ap-futuro",
        network: "potable",
        routing: "empotrado",
        name: "Previsión agua fría — Futuro ½ baño SO",
        diameter: "Ø 1/2\" (20 mm)",
        material: "PVC presión (tapón)",
        status: "previsto",
        points: [
          [0.96, 11.32],
          [1.45, 11.32],
          [1.45, 11.05],
          [2.35, 11.05],
        ],
        label: { text: "AP prev. Ø 1/2\"", x: 1.92, y: 11.22 },
        note: "Derivación futura empotrada en tabique liviano desde DH-SO cuando se habilite el medio baño social en 3.ª planta.",
      },

      // --- AGUAS GRISES ---
      {
        id: "p3-ag-cocineta",
        network: "greywater",
        routing: "cielo-raso",
        name: "Desagüe Cocineta SE → DH-SE (BG-3)",
        diameter: "Ø 2\" (50 mm)",
        material: "PVC sanitario · S = 2%",
        status: "propuesto",
        points: [
          [6.35, 10.50],
          [7.35, 11.05],
          [7.82, 10.58],
        ],
        label: { text: "AG Ø 2\" · S=2%", x: 6.72, y: 10.52 },
        note: "Lavaplatos con sifón y rejilla de piso de la cocineta colgados en entrepiso/cielo raso hacia la bajante BG-3 pegada a columna C9.",
      },

      // --- AGUAS NEGRAS (RESERVA FUTURA) ---
      {
        id: "p3-an-futuro",
        network: "blackwater",
        routing: "cielo-raso",
        name: "Previsión desagües — Futuro ½ baño SO",
        diameter: "Ø 4\" (WC) · Ø 2\" (lav.)",
        material: "PVC sanitario (tapón)",
        status: "previsto",
        points: [
          [2.35, 11.05],
          [1.45, 11.05],
          [0.96, 11.32],
        ],
        label: { text: "AN prev. Ø 4\"", x: 1.75, y: 10.88 },
        note: "Dejar previstos los pases de losa en el eje DH-SO (x=0.96, y=11.32) con tapón hermético si aún no se construye el ½ baño.",
      },

      // --- AGUAS LLUVIAS (CANALETA OESTE CUBIERTA) ---
      {
        id: "p3-all-canaleta",
        network: "stormwater",
        routing: "exterior",
        name: "Canaleta perimetral Oeste de cubierta → BP-1/2/3",
        diameter: "Canal 15×12 cm · S = 1%",
        material: "Aluzinc / PVC pluvial",
        status: "propuesto",
        points: [
          [0.85, 1.35],
          [0.85, 11.45],
        ],
        label: { text: "Canaleta Oeste · S=1% (cubierta)", x: 0.65, y: 4.15, rotate: -90 },
        note: "Pendiente suave de cubierta metálica hacia el Oeste recogida por una canaleta exterior continua conectada a las 3 bajantes BP-1, BP-2 y BP-3.",
      },
    ],

    wetWalls: [
      {
        id: "p3-ww-cocineta",
        x: 5.30, y: 11.26, w: 2.55, h: 0.15,
        label: "Respaldo 15 cm · Cocineta SE",
        shortLabel: "15 cm",
        note: "Murete/tabique sanitario de 15 cm tras el mesón para alojar AP Ø 1/2\" y descarga Ø 2\" del lavaplatos rumbo a DH-SE.",
      },
    ],

    nodes: [
      // Cocineta SE
      { id: "p3-n-dhse", kind: "stack-down", x: 7.82, y: 10.58, code: "DH-SE", name: "Ducto húmedo SE (BG-3 · MP-3)", diameter: "BG 2\" · AP 1/2\"", status: "propuesto", note: "Arranca aquí y baja junto a columna C9 hasta el colector de Patio Sur en P1." },
      { id: "p3-n-lavaplatos", kind: "trap", x: 7.35, y: 11.05, code: "LP", name: "Lavaplatos Cocineta SE", diameter: "AP 1/2\" · AG 2\"", heightM: "h: 0.55–0.60 m", status: "propuesto", note: "Equipar con canastilla y trampa sifónica accesible bajo el mesón." },
      { id: "p3-n-rej-coc", kind: "drain", x: 6.35, y: 10.50, code: "RC", name: "Rejilla piso Cocineta", diameter: "Ø 2\" sifón", status: "propuesto", note: "Rejilla para lavado y prevención de derrames en terraza/cocineta." },

      // Ventilaciones que terminan en cubierta
      { id: "p3-n-vent1", kind: "vent", x: 0.96, y: 7.72, code: "V1", name: "Remate ventilación V1 (DH-O)", diameter: "Ø 2\" + sombrero", status: "propuesto", note: "Sube pegada al muro Oeste (sin estorbar la sala social) y sobresale ≥0.40 m sobre cubierta metálica." },
      { id: "p3-n-vent2", kind: "vent", x: 5.20, y: 6.06, code: "V2", name: "Ventilación V2 + Extracción Baño Princ.", diameter: "Ø 2\" + Ø 4–6\" ext.", status: "propuesto", note: "Remata en cubierta con sombrero ventilado pegado al eje de columna C5." },

      // Previsión futuro ½ baño
      { id: "p3-n-dhso", kind: "stack-down", x: 0.96, y: 11.32, code: "DH-SO", name: "Ducto reserva SO (futuro ½ baño)", diameter: "BN 4\" · AP 1/2\" prev.", status: "previsto", note: "Ubicado en esquina SO dentro de la zona punteada. Incluye ventilación prevista V3 Ø 2\"." },
      { id: "p3-n-fut-wc", kind: "wc-point", x: 1.45, y: 11.05, code: "WC*", name: "Inodoro previsto (futuro ½ baño)", diameter: "Ø 4\" prev.", heightM: "h: 0.20 m", status: "previsto", note: "Punto de descarga reservado para futura ampliación." },
      { id: "p3-n-fut-lav", kind: "trap", x: 2.35, y: 11.05, code: "SL*", name: "Lavamanos previsto (futuro ½ baño)", diameter: "Ø 2\" prev.", heightM: "h: 0.55 m", status: "previsto", note: "Punto previsto junto al tabique Este del futuro medio baño." },

      // Bajantes pluviales
      { id: "p3-n-bp1", kind: "storm-drain", x: 0.92, y: 2.08, code: "BP-1", name: "Emboquille pluvial BP-1", diameter: "Ø 3\" PVC", status: "propuesto", note: "Recibe el tercio Norte de la canaleta Oeste." },
      { id: "p3-n-bp2", kind: "storm-drain", x: 0.92, y: 6.22, code: "BP-2", name: "Emboquille pluvial BP-2", diameter: "Ø 3\" PVC", status: "propuesto", note: "Recibe el tercio central de la canaleta Oeste." },
      { id: "p3-n-bp3", kind: "storm-drain", x: 0.92, y: 10.42, code: "BP-3", name: "Emboquille pluvial BP-3", diameter: "Ø 3\" PVC", status: "propuesto", note: "Recibe el tercio Sur de la canaleta Oeste." },
    ],

    summaryRows: [
      { id: "p3-n-dhse", name: "Ducto DH-SE (inicio)", spec: "BG 2\" · AP", net: "Ducto" },
      { id: "p3-n-lavaplatos", name: "Lavaplatos Cocineta", spec: "1/2\" · 2\"", net: "Grises" },
      { id: "p3-n-rej-coc", name: "Rejilla Cocineta", spec: "Ø 2\"", net: "Grises" },
      { id: "p3-n-vent1", name: "Remate V1 (muro O)", spec: "Ø 2\"", net: "Negras" },
      { id: "p3-n-vent2", name: "V2 + Extracción P2", spec: "Ø 2\" + 4–6\"", net: "Negras" },
      { id: "p3-n-dhso", name: "Reserva DH-SO", spec: "BN 4\" prev.", net: "Previsto" },
      { id: "p3-n-fut-wc", name: "Inodoro previsto*", spec: "Ø 4\" prev.", net: "Previsto" },
      { id: "p3-n-fut-lav", name: "Lavamanos previsto*", spec: "Ø 2\" prev.", net: "Previsto" },
      { id: "p3-n-bp1", name: "Pluvial BP-1", spec: "Ø 3\"", net: "Lluvias" },
      { id: "p3-n-bp2", name: "Pluvial BP-2", spec: "Ø 3\"", net: "Lluvias" },
      { id: "p3-n-bp3", name: "Pluvial BP-3", spec: "Ø 3\"", net: "Lluvias" },
    ],

    notes: [
      "Cubierta metálica con caída continua al Oeste hacia canaleta perimetral de 15×12 cm y 3 bajantes (BP-1, BP-2, BP-3).",
      "Si el área de gimnasio requiere toma de agua/bebedero, se puede derivar fácilmente un punto Ø 1/2\" pegado al ducto DH-C (x=5.20).",
      "La ventilación V1 y V2 + extracción del baño principal P2 deben sobresalir ≥0.40 m sobre cubierta con sombreros anti-lluvia.",
      "Dejar encamado/mocheta y tapones en DH-SO permite construir el futuro ½ baño en 3.ª planta sin romper pisos de P2 ni P1.",
      "Rejillas con malla desmontable en los 3 emboquilles pluviales para evitar taponamiento por hojas.",
    ],
  },
};
