# Proyecto Casa (3 plantas)

> **Estado:** en diseño / anteproyecto  
> **Última actualización:** 2026-12-27

## Qué es (en 2 líneas)
Construcción / ampliación de casa de **3 plantas** a partir de bocetos propios en Planner 5D.  
Objetivo: ordenar y corregir el anteproyecto antes de llevarlo a arquitecto/ingeniero civil.

## Dónde vive
- **Prototipo (Planner 5D):** `proyectos/casa/prototipo/` — [notas-prototipo.md](casa/prototipo/notas-prototipo.md), [planta-1-cochera.jpg](casa/prototipo/planta-1-cochera.jpg), [planta-1-terreno.jpg](casa/prototipo/planta-1-terreno.jpg), [planta-2.png](casa/prototipo/planta-2.png), [planta-3.jpg](casa/prototipo/planta-3.jpg)
- **Estado actual / catastro:** [catastro-y-normas.md](casa/estado-actual/catastro-y-normas.md) (linderos, norma `#13159`, especificaciones) y [levantamiento-2026-12-23.md](casa/estado-actual/levantamiento-2026-12-23.md) (medidas reales 1.ª planta, columnas, sanitarios y eléctricos)
- **Anteproyecto HTML:** [estado-actual-standalone.html](casa/anteproyecto/estado-actual-standalone.html) (estado actual a escala), [prototipo-propuesto-standalone.html](casa/anteproyecto/prototipo-propuesto-standalone.html) (propuesta 3 plantas, selector `1/2/3`) y [prototipo-3d-standalone.html](casa/anteproyecto/prototipo-3d-standalone.html) (visor 3D interactivo enlazado con los 2 planos 2D)
- **CLI del anteproyecto:** [plan-cli.js](casa/anteproyecto/scripts/plan-cli.js) — usar siempre para gestionar Propuestas IA y elementos base (añadir/quitar/aprobar/rechazar), validar y recompilar el standalone (`node scripts/plan-cli.js --help`). Ver [AGENTS.md](casa/anteproyecto/AGENTS.md).

## Resumen clave (real vs Planner 5D)
- **Predio real:** Mi Lote Etapa 1, Mz. `5153`, Solar `10` (esquinero, `100.87 m²`, rectángulo `8.50 × 12.00 m` con chaflán NO `1.50 × 1.50 m`). Planner 5D usó `7.80 × 13.71 m`.
- **Diferencia física:** construido `~8.03 m` (`~95.2 m²`); sobra `~25–47 cm` probablemente al **Este (Solar #11)** porque el cerramiento Oeste topa con acera municipal (`1.92 m` libres en patio Oeste).
- **Cochera futura:** para `≥ 2.60–2.80 m` habrá que recortar `~0.70–0.90 m` hacia el Cuarto NO.
- **Puntos técnicos:** escalera en L alineada en 3 plantas; revisar ducto/ventilación en baños (2.ª) y medio baño (3.ª); transición de hormigón/bloque (1.ª) a estructura metálica techada (incluye terraza 3.ª). Paquete final: planos arquitectónicos, estructurales, hidrosanitarios y eléctricos firmados.

## Pendientes por definir
- Medir **muro Sur por fuera (E–O)** de esquina a esquina (`$0`).
- **Replanteo topográfico** con `Plano Urbanístico No. 67` (`08/07/2015`) antes de que construya vecino en Solar #11.
- Verificar vigencia de la **hipoteca abierta BIESS** (`nov-2018`) antes de trámites.
- Definir tipo de vehículo para cochera y si se mantienen 4 dormitorios en 2.ª planta.
- Archivar en `estado-actual/` las 17 fotos (opcional).

## Decisiones importantes
- 2026-12-22 — Estructura separada en `prototipo/`, `estado-actual/` y `anteproyecto/`.
- 2026-12-22 — Toda la ampliación en **estructura metálica y techada** por costo (incluye terraza 3.ª).
- 2026-12-23 — Levantamiento real registrado en `estado-actual/levantamiento-2026-12-23.md` y planos HTML actualizados con regla de medición y capa Sombra catastro.
- 2026-12-24 — Compactada esta ficha eliminando duplicados que ya viven en `catastro-y-normas.md` y `levantamiento-2026-12-23.md`.
- 2026-12-27 — Alturas y escalera: `P1→P2 = 3.20 m` (libre `2.80 m`), `P2→P3 = 3.15 m` (libre `2.75 m`), `P3 = 3.00–3.20 m`; **Escalera en L con doble abanico a 30°** (`0.95 m`, `18C`, caja `2.82×3.09 m`, Estar P2 `4.00 m²` intacto, llegada al Oeste en `x=6.99`, gálibo Dorm. 1 `≥ 2.42 m`); vano Hall P1 abierto `0.84 m`.
- 2026-12-27 — Propuestas IA con escala `%` y CLI modular `anteproyecto/scripts/plan-cli.js` (`apply-decisions`, `add/remove-proposal`, `add/remove-base`, `validate --build`); promovidos a P1 base `p1-v-c5-c8` y `p1-c6b`.
- 2026-12-27 — Propuestas IA ajustadas a P1 con pilares de hormigón o acero (transición con placas base en C2–C9) y P2/P3 **100% estructura metálica** (steel deck, tabiquería liviana y cubierta metálica).
- 2026-12-27 — Promovidos a P2 base `p2-v-y1`, `p2-v-borde-o`, `p2-v-central` y `p2-c3b`; aprobada transición P1→P2 en acero (retirado `prop-p1-m-transicion-acero`) y descartado `prop-p1-m-porton-po0`.
- 2026-12-27 — Aclaración constructiva: estructura metálica en **pilares + vigas + losa (steel deck) / cubierta** como pórticos rígidos (sin arriostres) y **paredes de bloque normal (9 cm)** (`~124 ton` servicio totales a P1; `C5 ~22–24 ton`, flecha `L/480`).
- 2026-12-27 — Promovidas 10 propuestas a P2 base (`p2-v-po1`, `p2-v-y2`, `p2-v-y3`, brochales de escalera, `p2-v-borde-e`, `p2-m1b`, y reubicación `M1→M1'` / `M3→M3'`; retiradas `p2-c1v`, `p2-c7v` y `prop-p2-m-m3`).
- 2026-12-27 — Promovidas a base `p2-c6b` (cierra P2) y 14 propuestas de P3 (pórticos/vigas de cubierta, brochales de escalera, `p3-m1b`, `p3-c3b` y reubicación `M1→M1'` / `M3→M3'`; retiradas `p3-c1v` y `p3-c7v`). Integrada `prop-p3-z-gym` y spec steel deck P3 (`350–400 kg/m²`, cal. 20, `L/480`): **0 propuestas pendientes** en P1/P2/P3.
- 2026-12-27 — Creado visor 3D separado (`prototipo-3d.html` / `prototipo-3d-standalone.html`, Three.js r147 offline en `js/vendor/` + módulos `js/3d/`) con navegación cruzada entre Estado Actual 2D, Prototipo 2D y Vista 3D.
