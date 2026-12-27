/**
 * Datos de Transición (Estado Actual → Prototipo Propuesto, 1.ª Planta).
 * Compara exactamente estado-actual-data.js vs prototipo-p1-data.js para mostrar:
 *   - Qué muros y sistemas existentes SE MANTIENEN sin dañar.
 *   - Qué tramos deben DEMOLERSE / RECORTARSE (marcando ahorro opcional en cocina/C7).
 *   - Qué instalaciones existentes requieren REUBICARSE.
 */
window.CasaPlan = window.CasaPlan || {};
window.CasaPlan.PROTOTIPO_TRANSICION_DATA = {
  // Ambientes reales actuales (fondo fantasma en modo Estado Actual / Transición)
  existingRooms: [
    { id: "ex-cuarto-no", name: "Cuarto NO (actual)", x: 2.10, y: 1.09, w: 2.93, h: 2.38 },
    { id: "ex-sala", name: "Sala (actual)", x: 5.12, y: 1.62, w: 2.82, h: 5.95 },
    { id: "ex-cocina", name: "Cocina (actual)", x: 2.10, y: 3.56, w: 2.93, h: 2.70 },
    { id: "ex-bano", name: "Baño (actual)", x: 2.10, y: 6.35, w: 1.90, h: 1.22 },
    { id: "ex-pasillo", name: "Pasillo (actual)", x: 4.09, y: 6.35, w: 0.94, h: 1.22 },
    { id: "ex-hab-so", name: "Hab. SO (actual)", x: 2.10, y: 7.66, w: 2.93, h: 2.80 },
    { id: "ex-hab-se", name: "Hab. SE (actual)", x: 5.12, y: 7.66, w: 2.82, h: 2.80 },
  ],

  // Muros existentes que se MANTIENEN sin dañar
  keepWalls: [
    {
      id: "kw-cerramiento-o",
      name: "Cerramiento Oeste trasero",
      x: 0.00, y: 4.55, w: 0.09, h: 7.45,
      lenM: 7.45,
      note: "Se conserva intacto desde el fin del portón en L hasta la esquina SO. Puede recibir el medidor de luz reubicado (y ≥ 4.60 m).",
    },
    {
      id: "kw-perimetro-e",
      name: "Perímetro Este completo",
      x: 7.94, y: 1.53, w: 0.09, h: 9.02,
      lenM: 9.02,
      note: "Muro medianero hacia Solar #11: se conserva íntegro sin demoliciones.",
    },
    {
      id: "kw-fachada-n-no",
      name: "Fachada Norte (tramo Sala)",
      x: 2.84, y: 1.00, w: 2.28, h: 0.09,
      lenM: 2.28,
      note: "Tramo existente del antiguo Cuarto NO que pasa a cerrar la nueva Sala ampliada.",
    },
    {
      id: "kw-quiebre-n",
      name: "Quiebre fachada Norte (C2)",
      x: 5.03, y: 1.00, w: 0.09, h: 0.53,
      lenM: 0.53,
      note: "Pequeño muro existente en el quiebre junto a la columna C2; se mantiene.",
    },
    {
      id: "kw-fachada-n-sala",
      name: "Fachada Norte Sala Este",
      x: 5.03, y: 1.53, w: 3.00, h: 0.09,
      lenM: 3.00,
      note: "Fachada principal actual de la Sala: se conserva sin tocar estructura.",
    },
    {
      id: "kw-oeste-comedor",
      name: "Muro Oeste Comedor y Cocina",
      x: 2.01, y: 6.26, w: 0.09, h: 4.29,
      lenM: 4.29,
      note: "Se conserva continuo en línea recta desde C4 hasta la columna C7 (eje C4–C7), cerrando comedor y cocina sin demolición.",
    },
    {
      id: "kw-quiebre-c4",
      name: "Quiebre cochera / comedor (eje C4)",
      x: 2.10, y: 6.26, w: 0.83, h: 0.09,
      lenM: 0.83,
      note: "Se conserva el tramo Oeste del muro existente Cocina/Baño junto a C4 (y = 6.26), alineando el cierre de la cochera (6.26 m de fondo) con el Pórtico Y2 sin demoler ni construir murete extra.",
    },
    {
      id: "kw-sur-casa",
      name: "Muro Sur casa (completo hasta C7)",
      x: 2.01, y: 10.46, w: 6.02, h: 0.09,
      lenM: 6.02,
      note: "Se conserva completo hasta la columna C7 (cocina y dormitorio SE).",
    },
    {
      id: "kw-central-sur",
      name: "Muro central Sur (Cocina / Dorm. 1)",
      x: 5.03, y: 8.35, w: 0.09, h: 2.20,
      lenM: 2.20,
      note: "Se conserva desde el arranque del Dormitorio 1 y el mesoncito desayunador (y = 8.35) hasta C8, dejando abierto un paso de 1.14 m (y = 7.21 → 8.35) hacia el Hall escalera, Baño social y Dormitorio 1. Ideal para reubicar el tablero eléctrico.",
    },
  ],

  // Muros existentes a DEMOLER / RECORTAR
  demolishWalls: [
    {
      id: "dw-porton-l",
      name: "Apertura portón en L (cerram. O)",
      x: 0.00, y: 1.50, w: 0.09, h: 3.05,
      lenM: 3.05,
      reason: "Necesario para abrir el portón vehicular en L. Implica mover el medidor de luz actual (y = 1.55 m).",
      optionalSave: false,
    },
    {
      id: "dw-fachada-cochera",
      name: "Recorte fachada Norte (cochera)",
      x: 2.01, y: 1.00, w: 0.83, h: 0.09,
      lenM: 0.83,
      reason: "Se recorta para lograr 2.75 m libres de ancho en la cochera. Afecta a la columna C1 (x = 2.055).",
      optionalSave: false,
    },
    {
      id: "dw-oeste-no-cocina",
      name: "Muro Oeste Cuarto NO / Cocina",
      x: 2.01, y: 1.09, w: 0.09, h: 5.17,
      lenM: 5.17,
      reason: "Se retira y se reemplaza por el nuevo muro en x = 2.84 m para dar paso a la cochera.",
      optionalSave: false,
    },
    {
      id: "dw-div-no-cocina",
      name: "División Cuarto NO / Cocina",
      x: 2.10, y: 3.47, w: 2.93, h: 0.09,
      lenM: 2.93,
      reason: "Tabique interior que se demuele para integrar el área de la nueva Sala.",
      optionalSave: false,
    },
    {
      id: "dw-central-sala",
      name: "Muro central N–S (tramo Sala)",
      x: 5.03, y: 1.62, w: 0.09, h: 6.73,
      lenM: 6.73,
      reason: "Se demuele para abrir la Sala en L e incluye los 1.14 m (y = 7.21 → 8.35) para abrir el paso al Hall escalera, Baño social y Dormitorio 1. OJO: contiene el tablero de breakers (x = 4.85, y = 4.80) y debe respetar soporte hacia C2/C5 (evaluar viga).",
      optionalSave: false,
    },
    {
      id: "dw-cocina-bano",
      name: "División Cocina / Baño actual",
      x: 2.93, y: 6.26, w: 2.10, h: 0.09,
      lenM: 2.10,
      reason: "Se demuele para formar el nuevo Comedor abierto hacia la Sala, conservando el tramo Oeste (x = 2.10 → 2.93) junto a C4.",
      optionalSave: false,
    },
    {
      id: "dw-bano-pasillo",
      name: "División Baño / Pasillo actual",
      x: 4.00, y: 6.35, w: 0.09, h: 1.22,
      lenM: 1.22,
      reason: "Tabique del baño actual que se elimina al trasladar el baño bajo la escalera.",
      optionalSave: false,
    },
    {
      id: "dw-bano-hab-so",
      name: "División Baño-Pasillo / Hab. SO",
      x: 2.10, y: 7.57, w: 2.93, h: 0.09,
      lenM: 2.93,
      reason: "Se elimina para unir visualmente el Comedor con la nueva Cocina abierta y su barra.",
      optionalSave: false,
    },
    {
      id: "dw-sala-hab-se",
      name: "División Sala / Hab. SE actual",
      x: 5.12, y: 7.57, w: 2.82, h: 0.09,
      lenM: 2.82,
      reason: "Se retira para ubicar el baño social bajo la escalera y el nuevo límite de Dormitorio 1 (y = 8.35).",
      optionalSave: false,
    },
  ],

  // Instalaciones existentes: conservar vs reubicar
  existingSystems: [
    {
      id: "sys-agua",
      status: "keep",
      short: "Agua",
      name: "Caja / medidor de agua potable",
      x: 1.58, y: -0.15,
      note: "Ubicada fuera del predio al Norte: se conserva sin cambios (verificar protección al paso vehicular por chaflán NO).",
    },
    {
      id: "sys-cr1",
      status: "keep",
      short: "CR-1",
      name: "Caja de registro exterior CR-1",
      x: 1.15, y: -0.15,
      note: "Se conserva en la vereda Norte; colocar tapa reforzada si queda cerca del acceso vehicular.",
    },
    {
      id: "sys-cr2",
      status: "keep",
      short: "CR-2",
      name: "Caja de registro exterior CR-2",
      x: 0.08, y: 0.15,
      note: "Se conserva fuera de la semicurva NO.",
    },
    {
      id: "sys-cr-p1",
      status: "keep",
      short: "Reg.",
      name: "Caja de registro patio (junto a baño actual)",
      x: 1.45, y: 7.35,
      note: "Se conserva bajo el patio Oeste y sirve como referencia para conectar desagües de cocina y baño social.",
    },
    {
      id: "sys-cr-p2",
      status: "keep",
      short: "Reg.",
      name: "Caja de registro patio (zona Sur)",
      x: 1.50, y: 10.90,
      note: "Se conserva en el patio Oeste cerca del retiro Sur.",
    },
    {
      id: "sys-lavadero",
      status: "keep",
      short: "Lav.",
      name: "Lavadero exterior (esquina SO)",
      x: 0.56, y: 11.52,
      note: "Permanece exactamente en la misma esquina Suroeste del patio.",
    },
    {
      id: "sys-medidor-luz",
      status: "relocate",
      short: "Med.!",
      name: "Medidor de luz (REUBICAR)",
      x: 0.00, y: 1.55,
      note: "Cae exactamente dentro de la apertura del portón en L (y = 1.50 → 4.55). Coordinar con CNEL su traslado al cerramiento conservado (y ≥ 4.60 m).",
    },
    {
      id: "sys-tablero",
      status: "relocate",
      short: "Tab.!",
      name: "Tablero de breakers (REUBICAR)",
      x: 4.85, y: 4.80,
      note: "Está empotrado en el tramo de muro central a demoler (y = 1.62 → 8.35). Reubicarlo hacia el muro central conservado en cocina (y ≥ 8.35 m).",
    },
    {
      id: "sys-bano-actual",
      status: "relocate",
      short: "Baño!",
      name: "Baño actual (TRASLADAR)",
      x: 3.05, y: 6.96,
      note: "Se desmontan aparatos para abrir el Comedor y se traslada el baño social bajo la escalera en L (x = 5.95 → 6.90).",
    },
    {
      id: "sys-fregadero",
      status: "relocate",
      short: "Freg.!",
      name: "Fregadero cocina actual (TRASLADAR)",
      x: 3.16, y: 6.07,
      note: "Se mueve desde y = 5.90 m hacia el nuevo mesón en L al Sur de la cocina (y ≈ 10.1 m).",
    },
  ],

  // Notas prácticas de obra (sin dañar lo existente)
  notes: [
    "Primero reubicar instalaciones críticas: medidor de luz (cae en el portón L) y tablero de breakers (cae en muro central a demoler).",
    "Confirmado: la pared Oeste de la cocina se mantiene en x = 2.01 m (eje C4–C7), conservando el muro existente y la columna C7 sin demoler (~3.25 m ahorrados).",
    "La columna C1 (x = 2.055) requiere viga de transferencia o nueva columna C1' antes de demoler el muro Oeste del Cuarto NO.",
    "Antes de abrir el muro central N–S (tramo Sala, 6.73 m), verificar con ingeniero que exista viga superior entre C2 y C5.",
    "Se conservan intactos ~35.7 m de muros perimetrales/divisorios clave, además de las cajas de agua, registros y lavadero SO.",
  ],
};
