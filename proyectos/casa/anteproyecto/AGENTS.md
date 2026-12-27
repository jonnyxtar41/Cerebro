# Reglas del anteproyecto (`proyectos/casa/anteproyecto/`)

- Usar siempre `node scripts/plan-cli.js` (desde `proyectos/casa/anteproyecto/`) en lugar de editar `data/prototipo-*.js` a mano para Propuestas IA y elementos base.
- Subcomandos:
  - `node scripts/plan-cli.js list [--floor p1|p2|p3] [--base]` — listar propuestas (ordenadas por `%`) o columnas/vigas base.
  - `node scripts/plan-cli.js apply-decisions [--file <txt>|--stdin|--approve id1,id2|--reject id3,id4] [--dry-run] [--no-build]` — aplicar decisiones copiadas del visor (promueve a base y limpia propuestas).
  - `node scripts/plan-cli.js add-proposal --floor p1|p2|p3 --group columns|beams|zones|markers --json '{...}' [--replace] [--dry-run] [--no-build]` — agregar o reemplazar propuesta (o `--file <lote.json>`).
  - `node scripts/plan-cli.js remove-proposal <id1> [id2 ...] [--dry-run] [--no-build]` — eliminar propuestas (incluye cascada `dependsOn`).
  - `node scripts/plan-cli.js add-base --floor p1|p2|p3 --group columns|beams|walls|openings|furniture --json '{...}' [--dry-run] [--no-build]` — insertar elemento en planta base.
  - `node scripts/plan-cli.js remove-base --floor p1|p2|p3 --group columns|beams --id <id1> [id2 ...] [--dry-run] [--no-build]` — eliminar elemento de planta base.
  - `node scripts/plan-cli.js validate [--build]` — verificar sintaxis (`node --check`), validar propuestas y recompilar `prototipo-propuesto-standalone.html`.
- Editar `data/prototipo-*.js` a mano solo para cambios geométricos complejos (habitaciones, polígonos, escalera, cotas o `notes[0]`).
- Terminar siempre cualquier cambio ejecutando `node scripts/plan-cli.js validate --build`.
