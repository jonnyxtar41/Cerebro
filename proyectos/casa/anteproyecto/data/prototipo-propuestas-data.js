/**
 * Capa modular de Propuestas IA (borradores revisables por planta).
 * Nunca modifica el diseño base (prototipo-p1/p2/p3-data.js). Solo lo que el usuario
 * aprueba se promueve luego a los archivos base.
 *
 * Estructura escalable por planta (p1, p2, p3):
 *   - columns: pilares propuestos / alternativos
 *   - beams:   vigas principales, pórticos, voladizos y brochales
 *   - zones:   zonas de atención estructural o funcional
 *   - markers: notas puntuales sobre el plano
 */
window.CasaPlan = window.CasaPlan || {};
window.CasaPlan.PROTOTIPO_PROPUESTAS_DATA = {
  meta: {
    batchTitle: "Propuestas IA — Pilares/losa metálica (pórticos rígidos) + paredes de bloque",
    updatedAt: "2026-12-27",
  },

  p1: {
    columns: [],

    beams: [],

    zones: [],

    markers: [],
  },

  p2: {
    columns: [],

    beams: [],

    zones: [],

    markers: [],
  },

  p3: {
    columns: [],

    beams: [],

    zones: [],

    markers: [],
  },
};
