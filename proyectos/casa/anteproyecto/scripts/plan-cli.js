#!/usr/bin/env node
/**
 * CLI unificado para gestionar Propuestas IA y diseño base del anteproyecto de la casa.
 * Uso: node scripts/plan-cli.js --help
 */
"use strict";

const fs = require("fs");
const path = require("path");
const {
  DATA_DIR,
  BASE_FLOOR_FILES,
  PROPUESTAS_FILE,
  FLOOR_IDS,
  PROPOSAL_GROUPS,
  loadProposalsData,
  loadBaseFloorData,
  writePropuestasFile,
  insertItemsIntoBaseFloorFile,
  removeItemsFromBaseFloorFile,
} = require("./lib/data-io");
const {
  parseDecisionText,
  findProposalById,
  convertProposalToBaseItem,
  validateAllProposals,
  addProposalItem,
  removeProposalIds,
} = require("./lib/proposals-ops");
const { verifyAndBuild } = require("./lib/verify-build");

function printHelp() {
  console.log(`
plan-cli.js — Gestor modular de Propuestas IA y diseño base (CasaPlan)

Subcomandos:
  list [--floor p1|p2|p3] [--base]
      Lista propuestas ordenadas por % de recomendación (o columnas/vigas base con --base).

  validate [--build]
      Verifica sintaxis de data/prototipo-*.js y validez de todas las propuestas.
      Con --build recompila prototipo-propuesto-standalone.html.

  apply-decisions [--file <txt>] [--stdin] [--approve id1,id2] [--reject id3,id4] [--dry-run] [--no-build]
      Aplica decisiones copiadas del visor ("Copiar decisiones") o listas explícitas:
      promueve vigas/columnas aprobadas a P1/P2/P3 base y elimina aprobadas/rechazadas de Propuestas IA.

  add-proposal --floor p1|p2|p3 --group columns|beams|zones|markers --json '{...}' [--replace] [--dry-run] [--no-build]
  add-proposal --file <lote.json> [--replace] [--dry-run] [--no-build]
      Agrega o reemplaza una propuesta (o un lote [{ floor, group, item }, ...]).

  remove-proposal <id1> [id2 ...] [--dry-run] [--no-build]
      Elimina propuestas por ID (incluye cascada si otra declara dependsOn).

  add-base --floor p1|p2|p3 --group columns|beams|walls|openings|furniture --json '{...}' [--dry-run] [--no-build]
      Inserta un elemento directamente en el archivo base de la planta indicada.

  remove-base --floor p1|p2|p3 --group columns|beams --id <id1> [id2 ...] [--dry-run] [--no-build]
      Elimina elementos por ID del archivo base de la planta indicada.

Flags generales:
  --dry-run   Muestra qué cambiaría sin modificar archivos ni recompilar.
  --no-build  Guarda y valida, pero omite recompilar el standalone HTML.
  --help, -h  Muestra esta ayuda.
`);
}

function parseArgs(argv) {
  const flags = {};
  const positionals = [];
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === "--help" || tok === "-h") {
      flags.help = true;
    } else if (tok === "--dry-run" || tok === "--no-build" || tok === "--build" || tok === "--base" || tok === "--stdin" || tok === "--replace") {
      flags[tok.slice(2)] = true;
    } else if (tok === "--id") {
      flags.id = flags.id || [];
      while (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
        flags.id.push(argv[++i]);
      }
    } else if (tok.startsWith("--")) {
      const key = tok.slice(2);
      const val = argv[i + 1];
      if (val === undefined || val.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = val;
        i++;
      }
    } else {
      positionals.push(tok);
    }
  }
  return { command: positionals[0], args: positionals.slice(1), flags };
}

function splitCsv(val) {
  if (!val || typeof val !== "string") return [];
  return val.split(",").map((s) => s.trim()).filter(Boolean);
}

function readStdinSync() {
  return fs.readFileSync(0, "utf8");
}

function getAllPrototipoDataFiles() {
  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => /^prototipo-.*\.js$/i.test(f))
    .map((f) => path.join(DATA_DIR, f));
}

function cmdList(flags) {
  const floors = flags.floor ? [flags.floor] : FLOOR_IDS;
  for (const fid of floors) {
    if (!FLOOR_IDS.includes(fid)) throw new Error(`Planta inválida: "${fid}"`);
  }

  if (flags.base) {
    for (const fid of floors) {
      const data = loadBaseFloorData(fid);
      console.log(`\n=== ${fid.toUpperCase()} — Diseño base ===`);
      console.log(`  Columnas (${(data.columns || []).length}):`);
      for (const c of data.columns || []) {
        console.log(`    [${c.id}] ${c.shortLabel || ""} (${c.status || "base"}) x=${c.x}, y=${c.y} — ${c.label}`);
      }
      console.log(`  Vigas (${(data.beams || []).length}):`);
      for (const b of data.beams || []) {
        console.log(`    [${b.id}] ${b.shortLabel || ""} (${b.kind || "viga"}) (${b.x1},${b.y1})→(${b.x2},${b.y2}) — ${b.label}`);
      }
    }
    return;
  }

  const propData = loadProposalsData();
  for (const fid of floors) {
    const fp = propData[fid] || {};
    const items = [];
    for (const gk of PROPOSAL_GROUPS) {
      for (const it of fp[gk] || []) {
        items.push({ ...it, _group: gk });
      }
    }
    items.sort((a, b) => (b.recommendationPct ?? -1) - (a.recommendationPct ?? -1));
    console.log(`\n=== ${fid.toUpperCase()} — Propuestas IA (${items.length}) ===`);
    for (const it of items) {
      const pct = typeof it.recommendationPct === "number" ? `${String(it.recommendationPct).padStart(3)}%` : "  ?%";
      console.log(`  ${pct} [${it.id}] (${it._group}) ${it.label}`);
    }
  }
}

function cmdValidate(flags) {
  const propData = loadProposalsData();
  const dataFiles = getAllPrototipoDataFiles();
  const result = verifyAndBuild({
    filesToCheck: dataFiles,
    propData,
    skipBuild: !flags.build,
  });
  console.log(`node --check: OK (${result.checked.length} archivos)`);
  console.log(
    `Propuestas válidas: ${result.proposalReport.total} (P1: ${result.proposalReport.countsByFloor.p1}, P2: ${result.proposalReport.countsByFloor.p2}, P3: ${result.proposalReport.countsByFloor.p3})`
  );
  if (result.buildOutput) console.log(result.buildOutput);
}

function cmdApplyDecisions(flags) {
  const dryRun = Boolean(flags["dry-run"]);
  const skipBuild = dryRun || Boolean(flags["no-build"]);

  let approvedIds = splitCsv(flags.approve);
  let rejectedIds = splitCsv(flags.reject);

  if (flags.file || flags.stdin) {
    const raw = flags.file ? fs.readFileSync(path.resolve(flags.file), "utf8") : readStdinSync();
    const parsed = parseDecisionText(raw);
    approvedIds = Array.from(new Set([...approvedIds, ...parsed.approvedIds]));
    rejectedIds = Array.from(new Set([...rejectedIds, ...parsed.rejectedIds]));
  }

  if (approvedIds.length === 0 && rejectedIds.length === 0) {
    throw new Error("No se indicaron decisiones. Usa --file, --stdin, --approve o --reject.");
  }

  const propData = loadProposalsData();
  const promotedByFloor = new Map();
  const skipped = [];
  const notFound = [];
  const idsToRemove = [];
  const filesToCheck = new Set([PROPUESTAS_FILE]);

  for (const id of approvedIds) {
    const found = findProposalById(propData, id);
    if (!found) {
      notFound.push({ action: "approve", id });
      continue;
    }
    const conv = convertProposalToBaseItem(found.floorId, found.groupKey, found.item);
    if (conv.skipped) {
      skipped.push({ id, floorId: found.floorId, groupKey: found.groupKey, reason: conv.reason });
      continue;
    }
    const key = `${found.floorId}:${found.groupKey}`;
    if (!promotedByFloor.has(key)) promotedByFloor.set(key, { floorId: found.floorId, groupKey: found.groupKey, items: [] });
    promotedByFloor.get(key).items.push(conv.item);
    idsToRemove.push(id);
  }

  const baseSummaries = [];
  for (const entry of promotedByFloor.values()) {
    const res = insertItemsIntoBaseFloorFile(entry.floorId, entry.groupKey, entry.items, { dryRun });
    baseSummaries.push({ floorId: entry.floorId, groupKey: entry.groupKey, ...res });
    filesToCheck.add(res.filePath);
  }

  const allRemoveIds = [...idsToRemove, ...rejectedIds];
  const rmResult = removeProposalIds(propData, allRemoveIds);
  for (const id of rmResult.notFound) {
    notFound.push({ action: "reject", id });
  }

  const writeRes = writePropuestasFile(propData, { dryRun });

  console.log(`${dryRun ? "[DRY-RUN] " : ""}Decisiones procesadas:`);
  for (const s of baseSummaries) {
    console.log(
      `  Promovidos a ${s.floorId}.${s.groupKey}: [${s.inserted.join(", ") || "ninguno"}]${s.createdGroup ? " (bloque creado)" : ""}${s.skippedDuplicates.length ? ` · duplicados omitidos: ${s.skippedDuplicates.join(", ")}` : ""}`
    );
  }
  if (rmResult.removed.length > 0) {
    console.log(`  Retirados de Propuestas IA (${rmResult.removed.length}):`);
    for (const r of rmResult.removed) {
      console.log(`    - [${r.id}] (${r.floorId}.${r.groupKey})${r.cascade ? " [cascada]" : ""}`);
    }
  }
  for (const sk of skipped) {
    console.log(`  OMITIDO [${sk.id}] (${sk.floorId}.${sk.groupKey}): ${sk.reason}`);
  }
  for (const nf of notFound) {
    console.log(`  NO ENCONTRADO (${nf.action}): ${nf.id}`);
  }

  if (dryRun) {
    const report = validateAllProposals(propData);
    console.log(`[DRY-RUN] Propuestas restantes tras el cambio: ${report.total} (ok: ${report.ok})`);
    return;
  }

  const verify = verifyAndBuild({
    filesToCheck: Array.from(filesToCheck),
    propData,
    skipBuild,
  });
  console.log(`Escrito: ${writeRes.filePath} (${writeRes.bytes} bytes)`);
  console.log(`node --check: OK (${verify.checked.length} archivos) · Propuestas totales: ${verify.proposalReport.total}`);
  if (verify.buildOutput) console.log(verify.buildOutput);
}

function cmdAddProposal(flags) {
  const dryRun = Boolean(flags["dry-run"]);
  const skipBuild = dryRun || Boolean(flags["no-build"]);
  const replace = Boolean(flags.replace);
  const propData = loadProposalsData();
  const entries = [];

  if (flags.file) {
    const raw = JSON.parse(fs.readFileSync(path.resolve(flags.file), "utf8"));
    const list = Array.isArray(raw) ? raw : [raw];
    for (const row of list) {
      entries.push({
        floorId: row.floor || row.floorId,
        groupKey: row.group || row.groupKey,
        item: row.item || row,
      });
    }
  } else {
    if (!flags.floor || !flags.group || !flags.json) {
      throw new Error("Usa --file <batch.json> o combina --floor, --group y --json '{...}'.");
    }
    const parsed = JSON.parse(flags.json);
    const list = Array.isArray(parsed) ? parsed : [parsed];
    for (const item of list) {
      entries.push({ floorId: flags.floor, groupKey: flags.group, item });
    }
  }

  const results = [];
  for (const e of entries) {
    results.push(addProposalItem(propData, e.floorId, e.groupKey, e.item, { replace }));
  }

  writePropuestasFile(propData, { dryRun });
  for (const r of results) {
    console.log(`${dryRun ? "[DRY-RUN] " : ""}${r.action}: [${r.id}] en ${r.floorId}.${r.groupKey}`);
  }

  if (dryRun) {
    const report = validateAllProposals(propData);
    console.log(`[DRY-RUN] Validación: ok=${report.ok}, total=${report.total}`);
    return;
  }

  const verify = verifyAndBuild({ filesToCheck: [PROPUESTAS_FILE], propData, skipBuild });
  console.log(`node --check: OK · Propuestas totales: ${verify.proposalReport.total}`);
  if (verify.buildOutput) console.log(verify.buildOutput);
}

function cmdRemoveProposal(args, flags) {
  if (args.length === 0) {
    throw new Error("Indica uno o más IDs: remove-proposal <id1> [id2 ...]");
  }
  const dryRun = Boolean(flags["dry-run"]);
  const skipBuild = dryRun || Boolean(flags["no-build"]);
  const propData = loadProposalsData();
  const res = removeProposalIds(propData, args);

  writePropuestasFile(propData, { dryRun });
  console.log(`${dryRun ? "[DRY-RUN] " : ""}Eliminadas: ${res.removed.length}`);
  for (const r of res.removed) {
    console.log(`  - [${r.id}] (${r.floorId}.${r.groupKey})${r.cascade ? " [cascada]" : ""}`);
  }
  if (res.notFound.length) {
    console.log(`No encontradas: ${res.notFound.join(", ")}`);
  }

  if (dryRun) return;
  const verify = verifyAndBuild({ filesToCheck: [PROPUESTAS_FILE], propData, skipBuild });
  console.log(`node --check: OK · Propuestas totales: ${verify.proposalReport.total}`);
  if (verify.buildOutput) console.log(verify.buildOutput);
}

function cmdAddBase(flags) {
  if (!flags.floor || !flags.group || !flags.json) {
    throw new Error("Usa: add-base --floor p1|p2|p3 --group columns|beams|walls|openings|furniture --json '{...}'");
  }
  const dryRun = Boolean(flags["dry-run"]);
  const skipBuild = dryRun || Boolean(flags["no-build"]);
  const parsed = JSON.parse(flags.json);
  const res = insertItemsIntoBaseFloorFile(flags.floor, flags.group, parsed, { dryRun });
  console.log(
    `${dryRun ? "[DRY-RUN] " : ""}Insertados en ${flags.floor}.${flags.group}: [${res.inserted.join(", ") || "ninguno"}]${res.createdGroup ? " (bloque creado)" : ""}${res.skippedDuplicates.length ? ` · duplicados omitidos: ${res.skippedDuplicates.join(", ")}` : ""}`
  );
  if (dryRun) return;
  const verify = verifyAndBuild({ filesToCheck: [res.filePath], skipBuild });
  console.log(`node --check: OK (${path.basename(res.filePath)})`);
  if (verify.buildOutput) console.log(verify.buildOutput);
}

function cmdRemoveBase(flags) {
  const ids = Array.isArray(flags.id) ? flags.id : splitCsv(flags.id);
  if (!flags.floor || !flags.group || ids.length === 0) {
    throw new Error("Usa: remove-base --floor p1|p2|p3 --group columns|beams --id <id1> [id2 ...]");
  }
  const dryRun = Boolean(flags["dry-run"]);
  const skipBuild = dryRun || Boolean(flags["no-build"]);
  const res = removeItemsFromBaseFloorFile(flags.floor, flags.group, ids, { dryRun });
  console.log(`${dryRun ? "[DRY-RUN] " : ""}Eliminados de ${flags.floor}.${flags.group}: [${res.removed.join(", ") || "ninguno"}]`);
  if (res.notFound.length) {
    console.log(`No encontrados: ${res.notFound.join(", ")}`);
  }
  if (dryRun) return;
  const verify = verifyAndBuild({ filesToCheck: [res.filePath], skipBuild });
  console.log(`node --check: OK (${path.basename(res.filePath)})`);
  if (verify.buildOutput) console.log(verify.buildOutput);
}

function main() {
  const { command, args, flags } = parseArgs(process.argv.slice(2));
  if (flags.help || !command) {
    printHelp();
    return;
  }

  switch (command) {
    case "list":
      cmdList(flags);
      break;
    case "validate":
      cmdValidate(flags);
      break;
    case "apply-decisions":
      cmdApplyDecisions(flags);
      break;
    case "add-proposal":
      cmdAddProposal(flags);
      break;
    case "remove-proposal":
      cmdRemoveProposal(args, flags);
      break;
    case "add-base":
      cmdAddBase(flags);
      break;
    case "remove-base":
      cmdRemoveBase(flags);
      break;
    default:
      throw new Error(`Subcomando desconocido "${command}". Usa --help para ver las opciones.`);
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
