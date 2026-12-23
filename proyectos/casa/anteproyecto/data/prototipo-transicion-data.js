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
      name: "Muro Oeste Comedor",
      x: 2.01, y: 5.85, w: 0.09, h: 1.80,
      lenM: 1.80,
      note: "Tramo existente que coincide con el cerramiento Oeste del nuevo Comedor.",
    },
    {
      id: "kw-sur-casa",
      name: "Muro Sur casa (tramo conservado)",
      x: 2.36, y: 10.46, w: 5.67, h: 0.09,
      lenM: 5.67,
      note: "Se conserva casi todo el muro Sur (cocina y dormitorio SE).",
    },
    {
      id: "kw-central-sur",
      name: "Muro central Sur (Cocina / Dorm. 1)",
      x: 5.03, y: 7.20, w: 0.09, h: 3.35,
      lenM: 3.35,
      note: "Se conserva intacto bajo el arranque de la escalera y como división Cocina / Dormitorio 1. Ideal para reubicar el tablero eléctrico.",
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
      x: 2.01, y: 1.09, w: 0.09, h: 4.76,
      lenM: 4.76,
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
      x: 5.03, y: 1.62, w: 0.09, h: 5.58,
      lenM: 5.58,
      reason: "Se demuele para abrir la Sala en L. OJO: contiene el tablero de breakers (x = 4.85, y = 4.80) y debe respetar soporte hacia C2/C5 (evaluar viga).",
      optionalSave: false,
    },
    {
      id: "dw-cocina-bano",
      name: "División Cocina / Baño actual",
      x: 2.10, y: 6.26, w: 2.93, h: 0.09,
      lenM: 2.93,
      reason: "Se demuele para formar el nuevo Comedor abierto hacia la Sala.",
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
    {
      id: "dw-retranqueo-cocina-o",
      name: "Retranqueo Oeste Cocina (opcional)",
      x: 2.01, y: 7.65, w: 0.09, h: 2.90,
      lenM: 2.90,
      reason: "AHORRO OPCIONAL: si mantienes la pared de la cocina en x = 2.01 m (como hoy), evitas demoler este tramo y conservas la columna C7 dentro del muro.",
      optionalSave: true,
    },
    {
      id: "dw-retranqueo-cocina-s",
      name: "Esquina Sur Cocina (opcional)",
      x: 2.01, y: 10.46, w: 0.35, h: 0.09,
      lenM: 0.35,
      reason: "AHORRO OPCIONAL: ligado al retranqueo de la cocina; se evita demoler si la cocina conserva su alineación actual en x = 2.01 m.",
      optionalSave: true,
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
      note: "Está empotrado en el tramo de muro central a demoler (y = 1.62 → 7.20). Reubicarlo hacia el muro central conservado en cocina (y ≥ 7.20 m).",
    },
    {
      id: "sys-bano-actual",
      status: "relocate",
      short: "Baño!",
      name: "Baño actual (TRASLADAR)",
      x: 3.05, y: 6.96,
      note: "Se desmontan aparatos para abrir el Comedor y se traslada el baño social bajo la escalera en L (x = 5.95 → 6.86).",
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
    "AHORRO FÁCIL (~3.25 m de demolición): si la cocina NO se retrae y queda en x = 2.01 m, conservas la pared Oeste actual y la columna C7.",
    "La columna C1 (x = 2.055) requiere viga de transferencia o nueva columna C1' antes de demoler el muro Oeste del Cuarto NO.",
    "Antes de abrir el muro central N–S (tramo Sala, 5.58 m), verificar con ingeniero que exista viga superior entre C2 y C5.",
    "Se conservan intactos ~33.1 m de muros perimetrales/divisorios clave, además de las cajas de agua, registros y lavadero SO.",
  ],
};
