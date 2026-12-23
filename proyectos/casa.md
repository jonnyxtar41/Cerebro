# Proyecto Casa (3 plantas)

> **Estado:** en diseño / anteproyecto  
> **Última actualización:** 2026-12-23

## Qué es (en 2 líneas)
Construcción / ampliación de casa de **3 plantas** a partir de bocetos propios hechos en Planner 5D.  
Objetivo: ordenar y corregir el anteproyecto antes de llevarlo a un arquitecto/ingeniero civil.

## Dónde vive
- **Imágenes prototipo (Planner 5D):** `proyectos/casa/prototipo/`
  - [planta-1-cochera.jpg](casa/prototipo/planta-1-cochera.jpg) — 1.ª planta con auto, esquina en chaflán y portón en L
  - [planta-1-terreno.jpg](casa/prototipo/planta-1-terreno.jpg) — 1.ª planta con cotas totales del terreno
  - [planta-2.png](casa/prototipo/planta-2.png) — 2.ª planta (balcón, 4 dormitorios, 2 baños)
  - [planta-3.jpg](casa/prototipo/planta-3.jpg) — 3.ª planta (zona gym, sala y cocina pequeña)
  - [notas-prototipo.md](casa/prototipo/notas-prototipo.md) — aclaraciones reales sobre los bocetos
- **Estado actual / catastro:**
  - [catastro-y-normas.md](casa/estado-actual/catastro-y-normas.md) — linderos, mensuras, norma `#13159` y especificaciones técnicas actuales (en texto plano)
  - [levantamiento-2026-12-23.md](casa/estado-actual/levantamiento-2026-12-23.md) — medidas reales de la 1.ª planta actual (ambientes, columnas, sanitarios y eléctricos)
- **Anteproyecto corregido:** `proyectos/casa/anteproyecto/`
  - [estado-actual-standalone.html](casa/anteproyecto/estado-actual-standalone.html) — plano base a escala autocontenido (funciona en cualquier vista previa/navegador); fuentes modulares en `styles.css`, `data/` y `js/` (compilar con `build-standalone.ps1`)
  - [prototipo-propuesto-standalone.html](casa/anteproyecto/prototipo-propuesto-standalone.html) — plano propuesto de **3 plantas** basado en Planner 5D sobre el terreno real (`8.03 × 12.00 m` + sombra catastro `8.50 × 12.00 m`), con escalera en L alineada, cochera de `2.75 m` y selector `1/2/3`; fuentes modulares en `prototipo-propuesto.html`, `prototipo.css`, `data/prototipo-p*-data.js` y `js/prototipo-*.js` (compilar con `build-prototipo-standalone.ps1`)
- **Gestión de tareas:** Zion

## Datos reales del predio (catastro Guayaquil)
- **Ubicación:** Mi Lote (Etapa 1 — Zona 8), Mz. 53 (catastral `5153`), Villa/Solar `10`, Parroquia Pascuales Urbano, Guayaquil.
- **Código predial:** `048 - 5153 - 010 - 0 - 0 - 0 - 1` | **Matrícula Inmobiliaria:** `484833` (solar **esquinero**).
- **Área del solar:** **`100.87 m²`** = rectángulo real **`8.50 × 12.00 m`** con recorte NO (`1.50 × 1.50 m`; en sitio es semicurva).
- **Linderos y mensuras:**
  - **Norte:** C. vehicular — `9.12 m` (`7.00` recto + `2.12` chaflán)
  - **Oeste:** C. vehicular — `10.50 m` (recto, cerramiento al ras de la acera municipal)
  - **Este:** Solar #11 — `12.00 m` (sin vecino construido aún)
  - **Sur:** Solar #9 — `8.50 m` (sin vecino construido aún)
- **Registro actual:** Entrega de Obra inscrita (`19-nov-2018`, No. `19857`) | Plano Urbanístico inscrito **`No. 67`** (`08-jul-2015`) | Hipoteca abierta BIESS (`19-nov-2018`, No. `17262`).

## Especificaciones técnicas actuales
- **Estructura:** hormigón | **Paredes:** bloque | **Pisos:** H/S | **Sobrepisos:** porcelanato
- **Escalera:** H/A | **Cubierta:** no | **Tumbado:** sí | **Eléctricas:** empotrado

## Comparación clave: real vs Planner 5D
- Planner 5D usó `7.80 m × 13.71 m`; el terreno real es **más ancho y más corto** (`9.12 m` frente / `8.50 m` fondo × `12.00 m` este / `10.50 m` oeste).
- **Ventaja:** lados **Norte y Oeste** dan a calle (buena luz, ventilación y margen para mejorar la cochera).

## Puntos a corregir / revisar
- **Escalera (en L):** en 1.ª y 2.ª planta ambos tramos **suben** (ingreso Oeste → Este → descanso → Sur por muro Este). En el plano final de 3.ª planta, dibujar bien el hueco/llegada (en el boceto se omitió por limitación de la app).
- **Cochera / portón en L:** validado el acceso sesgado por el chaflán (poste exterior) y apertura en L hacia afuera. `0.25 m` lateral en el borrador es ajustado; confirmar holgura con medidas reales.
- **Baños y plomería:** baño social (1.ª) ya incluye lavamanos bajo la escalera. Pendiente ventilación/ducto en baños (2.ª), evaluar baño *en suite* y medio baño en 3.ª.
- **Estructura:** alinear columnas y bajantes en los 3 pisos; transición sobre 1.ª planta existente (hormigón/bloque) hacia estructura metálica liviana. Planos finales requieren firma de arquitecto/ingeniero civil.
- **Paquete de planos requerido:** arquitectónicos, estructurales, hidrosanitarios y eléctricos (más voz/datos o detalles constructivos si aplica).

## Lo importante a tener en cuenta (antes de diseñar / construir)
- **Terreno real vs usado hoy:** el solar mide **`8.50 × 12.00 m`** (`100.87 m²`), pero lo construido suma `~8.03 m` (`~95.2 m²`; `55.7 m²` techados). Hay **`~25–47 cm` (`~3–5.6 m²`)** de diferencia respecto al catastro, probablemente al **Este (Solar #11)** porque el cerramiento Oeste ya topa con la acera municipal.
- **Paso rápido ($0):** medir el **muro Sur por fuera de esquina a esquina** para confirmar el ancho físico real total.
- **Replanteo topográfico (antes de ampliar y antes de que llegue vecino al Solar #11):** pedir replanteo de linderos + levantamiento planimétrico usando el **`Plano Urbanístico No. 67` (08/07/2015)** — Zona 8, Mz. `5153`, Solar `10`. Dejar mojones/marcas en las esquinas Este; idealmente contratarlo junto con el arquitecto/ingeniero para no pagar doble.
- **Cochera futura (proyecto):** hoy el patio Oeste es solo patio y mide **`1.92 m` libres** (no entra un auto y no se puede ampliar hacia la acera Oeste). Para la cochera futura (`≥ 2.60–2.80 m`) habrá que recortar `~0.70–0.90 m` hacia adentro en la zona del Cuarto NO.
- **Hipoteca BIESS:** verificar si la hipoteca abierta de nov-2018 sigue vigente antes de iniciar trámites formales de ampliación.

## Datos pendientes por definir
- Medida exterior de punta a punta del muro Sur (E–O).
- Tipo de vehículo para la cochera y si se mantienen 4 dormitorios en 2.ª planta.
- Plano HTML actualizado ([estado-actual-standalone.html](casa/anteproyecto/estado-actual-standalone.html)) con medidas reales (`8.03 m` ocupados, patio Oeste recto de `1.92 m`, muros `0.09 m`, esquina NO en semicurva) y capa conmutable **Sombra catastro** (`8.50 × 12.00 m`, `100.87 m²`) destacando la brecha de `+0.47 m` al Este.
- Archivar en `estado-actual/` las 17 fotos tomadas (opcional).

## Decisiones importantes
- 2026-12-22 — Guardar referencia visual en `Cerebro/proyectos/casa/` separando `prototipo/`, `estado-actual/` y `anteproyecto/`.
- 2026-12-22 — Incorporar datos catastrales reales (`100.87 m²`, esquinero, Mi Lote Etapa 1) como base sobre las medidas aproximadas de Planner 5D.
- 2026-12-22 — Toda la casa / ampliación se proyecta con **estructura metálica y techada** por costo (incluye terraza de 3.ª planta).
- 2026-12-22 — Objetivo documental: contar con planos **arquitectónicos, estructurales, hidrosanitarios y eléctricos**.
- 2026-12-23 — Levantamiento real de la 1.ª planta registrado en `estado-actual/levantamiento-2026-12-23.md`.
- 2026-12-23 — Corregidos bugs del plano HTML/SVG (pan/zoom con CTM, cotas H/V, build sin corrupción de `$`, impresión) y añadida regla de medición 2-puntos + coordenadas en vivo (`js/measure-tool.js`).
- 2026-12-23 — Confirmados en sitio: patio Oeste `1.92 m` libres (solo patio; acera Oeste municipal), muros `0.09 m`, baño al Oeste / pasillo al Este, esquina NO en semicurva y retiros N/S. Pendiente replanteo topográfico con `Plano Urbanístico No. 67` para definir franja Este (`~25–47 cm`).
